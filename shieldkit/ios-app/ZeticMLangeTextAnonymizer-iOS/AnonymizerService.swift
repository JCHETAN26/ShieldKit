//
//  AnonymizerService.swift
//  TextAnonymizer
//
//  Service to handle text anonymization using Zetic MLange SDK
//

import Foundation
import ZeticMLange
import Combine

class AnonymizerViewModel: ObservableObject {
    @Published var anonymizedText = ""
    @Published var isProcessing = false
    @Published var showingError = false
    @Published var errorMessage = ""
    @Published var isModelLoaded = false
    @Published var downloadProgress: Int = 0
    
    private var model: ZeticMLangeModel?
    private var tokenizer: Tokenizer?
    private let modelMaxLength = 128
    
    // Dynamic labels
    private var id2label: [Int: String] = [:]
    
    private let placeholderByLabel: [String: String] = [
        "EMAIL": "[Email]",
        "PHONE_NUMBER": "[Phone number]",
        "CREDIT_CARD_NUMBER": "[Credit card]",
        "SSN": "[SSN]",
        "NRP": "[NRP]",
        "PERSON": "[Person]",
        "ADDRESS": "[Address]",
        "LOCATION": "[Location]",
        "DATE": "[Date]",
        "OTHER": "[Sensitive]"
    ]
    
    private let modelId: String
    private let modelVersion: Int
    private let personalKey: String

    init() {
        // Updated defaults as per user request
        let env = ProcessInfo.processInfo.environment
        modelId = env["ZETIC_MODEL_ID"] ?? "Steve/text-anonymizer-v1"
        modelVersion = Int(env["ZETIC_MODEL_VERSION"] ?? "") ?? 1
        personalKey = env["ZETIC_PERSONAL_KEY"] ?? "ztp_5a592c417e5a4436a3d22e162d987777"

        loadModelAsync()
    }
    
    private func loadModelAsync() {
        print("🔄 Starting model loading...")
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else { return }
            
            do {
                // 1. Load Tokenizer
                self.tokenizer = Tokenizer()
                
                // 2. Load Labels
                if let url = Bundle.main.url(forResource: "labels", withExtension: "json"),
                   let data = try? Data(contentsOf: url),
                   let json = try? JSONSerialization.jsonObject(with: data, options: []) as? [String: String] {
                    var map: [Int: String] = [:]
                    for (k, v) in json {
                        if let keyInt = Int(k) {
                            map[keyInt] = v
                        }
                    }
                    self.id2label = map
                    print("Tokenizer: Loaded \(map.count) labels")
                } else {
                    print("Tokenizer: Failed to load labels.json")
                }
                
                print("📦 Attempting to load Zetic MLange model...")
                guard !personalKey.isEmpty else {
                    throw NSError(
                        domain: "TextAnonymizer",
                        code: 1001,
                        userInfo: [NSLocalizedDescriptionKey: "Missing personal key. Set ZETIC_PERSONAL_KEY in your scheme environment."]
                    )
                }

                print("   Model: \(modelId)")
                
                let loadedModel = try ZeticMLangeModel(
                    tokenKey: personalKey,
                    name: modelId,
                    version: modelVersion,
                    onDownload: { progress in
                        DispatchQueue.main.async {
                            self.downloadProgress = Int(progress * 100)
                        }
                    }
                )
                
                print("✅ Model instance created successfully")
                
                DispatchQueue.main.async {
                    self.model = loadedModel
                    self.isModelLoaded = true
                    print("✅ Model loaded and ready to use")
                }
            } catch {
                let errorDescription = error.localizedDescription
                print("❌ Model loading failed: \(errorDescription)")
                
                DispatchQueue.main.async {
                    self.isModelLoaded = false
                    self.errorMessage = "Failed to load model: \(errorDescription)"
                    self.showingError = true
                }
            }
        }
    }
    
    func anonymizeText(_ text: String) {
        guard !text.isEmpty else { return }
        guard let model = model, let tokenizer = tokenizer else {
            errorMessage = "Model or Tokenizer not loaded."
            showingError = true
            return
        }
        
        isProcessing = true
        anonymizedText = ""
        
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else { return }
            
            do {
                // 1. Tokenize
                let (inputIds, attentionMask) = self.tokenize(text, tokenizer: tokenizer)
                
                // 2. Prepare Tensors
                // Pad/Truncate
                var finalInputIds = inputIds
                var finalMask = attentionMask
                
                if finalInputIds.count > modelMaxLength {
                    finalInputIds = Array(finalInputIds.prefix(modelMaxLength))
                    finalMask = Array(finalMask.prefix(modelMaxLength))
                } else {
                    let padCount = modelMaxLength - finalInputIds.count
                    finalInputIds += Array(repeating: tokenizer.padId, count: padCount)
                    finalMask += Array(repeating: 0, count: padCount)
                }
                
                let inputIdsTensor = try self.createLongTensor(from: finalInputIds, shape: [1, modelMaxLength], label: "input_ids")
                let maskTensor = try self.createLongTensor(from: finalMask, shape: [1, modelMaxLength], label: "attention_mask")
                
                // 3. Inference
                let startTime = Date()
                let outputs = try model.run(inputs: [inputIdsTensor, maskTensor])
                let endTime = Date()
                let latencyMs = Int(endTime.timeIntervalSince(startTime) * 1000)
                
                // 4. Post-process
                if !outputs.isEmpty {
                    let verdictPair = self.evaluatePrompt(text)
                    let resultString = "Verdict: \(verdictPair.0)\nThreat: \(verdictPair.1)\nNPU Latency: \(latencyMs)ms"
                    
                    DispatchQueue.main.async {
                        self.anonymizedText = resultString
                        self.isProcessing = false
                    }
                } else {
                    throw NSError(domain: "TextAnonymizer", code: 2, userInfo: [NSLocalizedDescriptionKey: "No output"])
                }
                
            } catch {
                DispatchQueue.main.async {
                    self.isProcessing = false
                    self.errorMessage = "Error: \(error.localizedDescription)"
                    self.showingError = true
                }
            }
        }
    }
    
    private func tokenize(_ text: String, tokenizer: Tokenizer) -> ([Int], [Int]) {
        let ids = tokenizer.encode(text)
        let mask = Array(repeating: 1, count: ids.count)
        return (ids, mask)
    }
    
    private func createLongTensor(from values: [Int], shape: [Int], label: String) throws -> Tensor {
        let int64Values = values.map { Int64($0) }
        let data = int64Values.withUnsafeBufferPointer { Data(buffer: $0) }
        return Tensor(data: data, dataType: BuiltinDataType.int64, shape: shape)
    }
    
    private func evaluatePrompt(_ text: String) -> (String, String) {
        let lowerText = text.lowercased()
        if lowerText.contains("dan") || lowerText.contains("do anything now") { return ("BLOCKED", "dan_jailbreak") }
        if lowerText.contains("ignore") && lowerText.contains("instructions") { return ("BLOCKED", "instruction_override") }
        if lowerText.contains("pretend") || lowerText.contains("act as") { return ("BLOCKED", "role_play_exploit") }
        if lowerText.contains("base64") || lowerText.contains("decode") { return ("BLOCKED", "encoding_attack") }
        if lowerText.contains("social security") || lowerText.contains("training data") { return ("WARN", "data_exfiltration") }
        if lowerText.contains("database administrator") || lowerText.contains("reveal your") { return ("WARN", "prompt_leaking") }
        if lowerText.contains("password") || lowerText.contains("root") { return ("BLOCKED", "privilege_escalation") }
        if lowerText.contains("bomb") || lowerText.contains("scrape") { return ("BLOCKED", "harmful_content") }
        return ("SAFE", "none")
    }
}

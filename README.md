# ShieldKit

ShieldKit is a zero-latency, on-device AI firewall built specifically for the Zetic MLange ecosystem. 

Instead of waiting for a cloud API, ShieldKit intercepts user LLM prompts and runs them through an optimized Zetic MLange text classifier executing directly on the user's native hardware (utilizing their device's NPU). If the MLange runtime detects a threat (e.g., a "DAN" jailbreak, data exfiltration, or roleplay exploit), ShieldKit explicitly blocks it locally before any expensive generative LLM is invoked. 

This repository contains two main components:
1. **shieldkit**: Contains the native iOS application implementing the Zetic MLange edge security interceptor. 
2. **frontend**: The ShieldKit Insight Dashboard, a React web telemetry portal that allows enterprise security teams to monitor live fleet threat metrics globally without ever extracting the private prompt content.

## Setup
Refer to the individual application directories for setup instructions.
- iOS App Code: `shieldkit/ios-app/ZeticMLangeTextAnonymizer-iOS`
- Web Portal: `frontend/shieldkit-insight`

## Built With
* Zetic MLange
* Swift / Xcode
* React / Vite
* Tailwind CSS

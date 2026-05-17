# Adaptive Cryptographic Protocol Selection Based on Network QoS

This project implements an interactive cybersecurity and network security simulation platform that demonstrates the dynamic selection of cryptographic protocols (AES, AES+RSA, ECC) based on simulated network Quality of Service (QoS) parameters (latency, bandwidth, packet loss, jitter). The project includes a Flask backend with Socket.IO for real-time updates and a modern glassmorphism frontend built with TailwindCSS and Vanilla JS.

## User Review Required

> [!IMPORTANT]
> The application will require specific Python libraries: `Flask`, `Flask-SocketIO`, `pycryptodome`, `cryptography`, and `eventlet` (for SocketIO). 
> Please review the updated architecture incorporating all your requested additional features before we proceed with the execution.

## Open Questions

> [!WARNING]
> Do you have a preference for the TailwindCSS version (e.g., via CDN for simplicity, or installed via npm)? We will proceed with CDN for TailwindCSS and Chart.js unless specified otherwise.

## Proposed Changes

---

### Setup and Dependencies

#### [NEW] requirements.txt
Contains required python packages.
#### [NEW] app.py
The main Flask application serving templates and handling SocketIO connections.

---

### Network Simulation Modules

#### [NEW] network/qos.py
Simulates network QoS parameters based on user input.
#### [NEW] network/decision_engine.py
Implements the logic to select the cryptographic protocol based on QoS.
#### [NEW] network/packet_simulator.py
Handles the splitting of ciphertext into packets and simulates packet loss.
#### [NEW] network/retransmission.py
Handles retransmission of lost packets.

---

### Cryptography Modules

#### [NEW] crypto/aes_module.py
Implements AES-EAX encryption and decryption using PyCryptodome.
#### [NEW] crypto/rsa_module.py
Implements RSA encryption and decryption using the `cryptography` library.
#### [NEW] crypto/ecc_module.py
Implements ECC key exchange and encryption/decryption simulation.
#### [NEW] crypto/hybrid_module.py
Implements the hybrid AES+RSA approach.

---

### Frontend Components

#### [NEW] templates/index.html
The main futuristic cyber-security dashboard UI layout containing:
1. **Header Panel**: With dynamic reason display for algorithm switching.
2. **Sender Panel**: Input message, real encryption display.
3. **Network Simulation Panel**: Sliders, auto-simulation toggle.
4. **Live Topology/Network Graph**: Visual representation of the nodes (Sender -> Network -> Receiver) and Attacker.
5. **Eavesdropper/Attacker Panel**: Showing intercepted packets (ciphertext only).
6. **Receiver Panel**: Real decryption display, packet reassembly visualization.
7. **Analytics**: Throughput and retransmission metrics using Chart.js.

#### [NEW] static/css/style.css
Custom glassmorphism styles, glowing effects, and animations.
#### [NEW] static/js/main.js
Handles UI interactions, Chart.js analytics (including new metrics), and QoS sliders. Toggle for **Auto simulation mode**.
#### [NEW] static/js/socket.js
Manages real-time SocketIO communication with the backend.
#### [NEW] static/js/animations.js
Handles packet-by-packet transmission, dropping, retransmission visualization, packet reassembly, and encryption visual effects.

## Verification Plan

### Manual Verification
- Start the Flask app using `python app.py`.
- Open the dashboard in a web browser.
- Adjust the network sliders or activate **Auto Simulation Mode**.
- Observe the protocol dynamically switching with **Dynamic reason display**.
- Send a message and watch the **real encryption process**, **packet-by-packet animation**, **retransmission visualization**, and **packet reassembly**.
- Monitor the **Eavesdropper panel** to ensure only ciphertext is visible.
- Check the **Live topology graph** and real-time **throughput + retransmission metrics** in the analytics section.

# Adaptive Cryptographic Protocol Selection Based on Network QoS

I have completed the implementation of the SecureNet Simulator. This full-stack web application dynamically adapts cryptographic protocols based on simulated network QoS parameters.

## What Was Built

### 1. Flask Backend & Real Cryptography
- Implemented real AES-EAX encryption using PyCryptodome.
- Implemented RSA public/private key cryptography using the `cryptography` module.
- Implemented ECC key exchange where Elliptic Curve Diffie-Hellman is used to derive an AES session key.
- Flask-SocketIO integrates real-time communications between the backend and frontend.

### 2. Decision Engine
- The backend evaluates live network conditions (Latency, Bandwidth, Packet Loss, Jitter).
- If packet loss > 20% or latency > 300ms, it falls back to **AES**.
- If bandwidth is moderate (10-50 Mbps), it upgrades to **AES+RSA**.
- Under optimal conditions, it employs **ECC**.

### 3. Modern Futuristic Dashboard UI
- **Glassmorphism & Neon Elements**: Used Tailwind CSS combined with custom CSS for glowing elements, glass cards, and a dark cyber theme.
- **Auto Simulation Mode**: Added a toggle that randomly adjusts network conditions and automatically sends periodic messages, making the application alive out-of-the-box.
- **Topology & Eavesdropper Panel**: Visualized the Sender, Receiver, and Attacker nodes. Intercepted ciphertext is shown live to the attacker.
- **Animations**: Packets physically travel from Sender to Receiver. Packet drops are visualized in red, retransmissions in yellow, and successful receipts in cyan.
- **Charts**: Real-time analytical data on encryption time.
- **Live Terminal Logs**: Terminal-style logs that show the exact steps of packetization, transmission, and decryption.

## Running the Application

To run the application, open a terminal in your project directory and execute the following:

1. Install the required Python packages:
```bash
pip install -r requirements.txt
```

2. Start the Flask application:
```bash
python app.py
```

3. Open your browser and navigate to: `http://localhost:5000`

## Verification

When the application loads:
- Try entering a message in the **Sender Panel** and click "Encrypt & Send". You will see the cryptographic keys, ciphertext, and time taken.
- Watch the **Live Topology** as packets transmit. Adjust the "Packet Loss" slider to see packets drop and retransmit.
- Toggle the **AUTO mode** to watch the system dynamically switch algorithms, log events, and update charts completely automatically.

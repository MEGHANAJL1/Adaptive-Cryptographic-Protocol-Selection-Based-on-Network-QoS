import eventlet
eventlet.monkey_patch()

from flask import Flask, render_template, request
from flask_socketio import SocketIO, emit
import json
import time

from crypto import aes_module, rsa_module, ecc_module, hybrid_module
from network.decision_engine import decide_protocol
from network.packet_simulator import packetize

app = Flask(__name__)
app.config['SECRET_KEY'] = 'secret!'
socketio = SocketIO(app, async_mode='eventlet', cors_allowed_origins="*")

# Generate server-side keys
rsa_private_key, rsa_public_key = rsa_module.generate_keys()
ecc_private_key, ecc_public_key = ecc_module.generate_keys()

@app.route('/')
def index():
    return render_template('index.html')

@socketio.on('connect')
def test_connect():
    emit('log', {'msg': 'Connected to server'})
    emit('server_keys', {
        'rsa_public_key_ready': True,
        'ecc_public_key_ready': True
    })

@socketio.on('evaluate_qos')
def handle_qos_evaluation(data):
    latency = float(data.get('latency', 0))
    bandwidth = float(data.get('bandwidth', 0))
    packet_loss = float(data.get('packetLoss', 0))
    jitter = float(data.get('jitter', 0))
    
    protocol, sec_level, reason = decide_protocol(latency, bandwidth, packet_loss, jitter)
    emit('protocol_update', {
        'protocol': protocol,
        'securityLevel': sec_level,
        'reason': reason
    })
    emit('log', {'msg': f'Evaluated QoS: Latency {latency}ms, Loss {packet_loss}% -> Switch to {protocol}'})

@socketio.on('send_message')
def handle_send_message(data):
    plaintext = data.get('plaintext')
    protocol = data.get('protocol')
    
    emit('log', {'msg': f'Encrypting message using {protocol}...'})
    
    result = {}
    if protocol == 'AES':
        key = aes_module.generate_key()
        import base64
        result = aes_module.encrypt(plaintext, key)
        result['key'] = base64.b64encode(key).decode('utf-8')
    elif protocol == 'AES+RSA':
        result = hybrid_module.encrypt(plaintext, rsa_public_key)
    elif protocol == 'ECC':
        client_private_key, client_public_key = ecc_module.generate_keys()
        shared_key = ecc_module.generate_shared_key(client_private_key, ecc_public_key)
        result = ecc_module.encrypt(plaintext, shared_key)
        # Also need to send the client public key to the receiver to derive the same key
        from cryptography.hazmat.primitives import serialization
        result['client_public_key'] = client_public_key.public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo
        ).decode('utf-8')
    else:
        emit('log', {'msg': 'Error: Unknown protocol'})
        return

    result['protocol'] = protocol
    emit('encryption_complete', result)
    
    # Packetize
    packets = packetize(result)
    emit('log', {'msg': f'Message split into {len(packets)} packets'})
    emit('packetization_complete', {'packets': packets})

@socketio.on('decrypt_message')
def handle_decrypt_message(data):
    protocol = data.get('protocol')
    emit('log', {'msg': f'Decrypting message using {protocol}...'})
    
    try:
        decrypted = {}
        if protocol == 'AES':
            import base64
            key = base64.b64decode(data.get('key'))
            decrypted = aes_module.decrypt(
                data.get('ciphertext'),
                data.get('nonce'),
                data.get('tag'),
                key
            )
        elif protocol == 'AES+RSA':
            decrypted = hybrid_module.decrypt(
                data.get('ciphertext'),
                data.get('nonce'),
                data.get('tag'),
                data.get('encrypted_aes_key'),
                rsa_private_key
            )
        elif protocol == 'ECC':
            from cryptography.hazmat.primitives import serialization
            from cryptography.hazmat.backends import default_backend
            client_public_key_bytes = data.get('client_public_key').encode('utf-8')
            client_public_key = serialization.load_pem_public_key(
                client_public_key_bytes,
                backend=default_backend()
            )
            shared_key = ecc_module.generate_shared_key(ecc_private_key, client_public_key)
            decrypted = ecc_module.decrypt(
                data.get('ciphertext'),
                data.get('nonce'),
                data.get('tag'),
                shared_key
            )

        emit('decryption_complete', decrypted)
        emit('log', {'msg': 'Message decrypted successfully'})
    except Exception as e:
        emit('log', {'msg': f'Decryption error: {str(e)}'})

if __name__ == '__main__':
    socketio.run(app, debug=True, use_reloader=False, port=5000)

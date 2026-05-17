from . import aes_module
from . import rsa_module
import time

def encrypt(plaintext, rsa_public_key):
    start_time = time.time()
    
    # Generate AES session key
    aes_key = aes_module.generate_key()
    
    # Encrypt data with AES
    aes_result = aes_module.encrypt(plaintext, aes_key)
    
    # Encrypt AES key with RSA
    import base64
    from cryptography.hazmat.primitives.asymmetric import padding
    from cryptography.hazmat.primitives import hashes
    
    encrypted_key = rsa_public_key.encrypt(
        aes_key,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None
        )
    )
    
    end_time = time.time()
    
    return {
        'ciphertext': aes_result['ciphertext'],
        'nonce': aes_result['nonce'],
        'tag': aes_result['tag'],
        'encrypted_aes_key': base64.b64encode(encrypted_key).decode('utf-8'),
        'encryption_time_ms': (end_time - start_time) * 1000
    }

def decrypt(ciphertext_b64, nonce_b64, tag_b64, encrypted_aes_key_b64, rsa_private_key):
    start_time = time.time()
    
    # Decrypt AES key with RSA
    import base64
    from cryptography.hazmat.primitives.asymmetric import padding
    from cryptography.hazmat.primitives import hashes
    
    encrypted_aes_key = base64.b64decode(encrypted_aes_key_b64)
    aes_key = rsa_private_key.decrypt(
        encrypted_aes_key,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None
        )
    )
    
    # Decrypt data with AES
    aes_result = aes_module.decrypt(ciphertext_b64, nonce_b64, tag_b64, aes_key)
    
    end_time = time.time()
    
    return {
        'plaintext': aes_result['plaintext'],
        'decryption_time_ms': (end_time - start_time) * 1000
    }

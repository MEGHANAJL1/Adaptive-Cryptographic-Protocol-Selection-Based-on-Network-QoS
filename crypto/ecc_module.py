from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
import base64
import time
from . import aes_module

def generate_keys():
    private_key = ec.generate_private_key(ec.SECP256R1())
    public_key = private_key.public_key()
    return private_key, public_key

def generate_shared_key(private_key, peer_public_key):
    shared_key = private_key.exchange(ec.ECDH(), peer_public_key)
    # Perform key derivation
    derived_key = HKDF(
        algorithm=hashes.SHA256(),
        length=16, # 128-bit key for AES
        salt=None,
        info=b'ecc-key-exchange',
    ).derive(shared_key)
    return derived_key

def encrypt(plaintext, shared_key):
    start_time = time.time()
    # ECC primarily for key exchange, AES internally for message encryption
    aes_result = aes_module.encrypt(plaintext, shared_key)
    end_time = time.time()
    aes_result['encryption_time_ms'] = (end_time - start_time) * 1000
    return aes_result

def decrypt(ciphertext_b64, nonce_b64, tag_b64, shared_key):
    start_time = time.time()
    aes_result = aes_module.decrypt(ciphertext_b64, nonce_b64, tag_b64, shared_key)
    end_time = time.time()
    aes_result['decryption_time_ms'] = (end_time - start_time) * 1000
    return aes_result

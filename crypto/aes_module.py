from Crypto.Cipher import AES
from Crypto.Random import get_random_bytes
import base64
import time

def generate_key():
    return get_random_bytes(16) # 128-bit key

def encrypt(plaintext, key):
    start_time = time.time()
    cipher = AES.new(key, AES.MODE_EAX)
    nonce = cipher.nonce
    ciphertext, tag = cipher.encrypt_and_digest(plaintext.encode('utf-8'))
    end_time = time.time()
    
    return {
        'ciphertext': base64.b64encode(ciphertext).decode('utf-8'),
        'nonce': base64.b64encode(nonce).decode('utf-8'),
        'tag': base64.b64encode(tag).decode('utf-8'),
        'encryption_time_ms': (end_time - start_time) * 1000
    }

def decrypt(ciphertext_b64, nonce_b64, tag_b64, key):
    start_time = time.time()
    ciphertext = base64.b64decode(ciphertext_b64)
    nonce = base64.b64decode(nonce_b64)
    tag = base64.b64decode(tag_b64)
    
    cipher = AES.new(key, AES.MODE_EAX, nonce=nonce)
    plaintext = cipher.decrypt_and_verify(ciphertext, tag)
    end_time = time.time()
    
    return {
        'plaintext': plaintext.decode('utf-8'),
        'decryption_time_ms': (end_time - start_time) * 1000
    }

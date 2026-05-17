import random

def packetize(data_dict, chunk_size=32):
    # data_dict contains the encrypted payload, we serialize it to a string for transport
    import json
    data_str = json.dumps(data_dict)
    
    packets = []
    for i in range(0, len(data_str), chunk_size):
        packets.append({
            'seq_num': i // chunk_size,
            'payload': data_str[i:i+chunk_size],
            'total_packets': (len(data_str) + chunk_size - 1) // chunk_size
        })
    return packets

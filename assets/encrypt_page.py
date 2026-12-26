#!/usr/bin/env python3
"""Encrypt a prototype page for mullet-proto.github.io.

用法: python3 encrypt_page.py <明文.html> <输出的加密页.html> [模板加密页.html] [公钥 gate-public.json]
- 模板: 仓库里任意一个已加密页面（只取外壳，替换其中的 D）
- 公钥: 仓库 assets/gate-public.json（只能加密，不能解密）
加密方式与密码页一致: 随机 AES-256-GCM 加密页面，RSA-OAEP-SHA256 公钥包裹 AES 密钥。
"""
import base64, json, os, re, sys
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

def b64u(s): return int.from_bytes(base64.urlsafe_b64decode(s + '=' * (-len(s) % 4)), 'big')

def main(plain_path, out_path, tpl_path, pub_path):
    jwk = json.load(open(pub_path))
    pub = rsa.RSAPublicNumbers(b64u(jwk['e']), b64u(jwk['n'])).public_key()
    plain = open(plain_path, 'rb').read()
    key = AESGCM.generate_key(256); iv = os.urandom(12)
    d = AESGCM(key).encrypt(iv, plain, None)
    k = pub.encrypt(key, padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None))
    D = json.dumps({'k': base64.b64encode(k).decode(), 'iv': base64.b64encode(iv).decode(), 'd': base64.b64encode(d).decode()})
    tpl = open(tpl_path, encoding='utf-8').read()
    m = re.search(r'const D=(\{.*?\}),L=', tpl); assert m, '模板里没找到 const D='
    open(out_path, 'w', encoding='utf-8').write(tpl[:m.start(1)] + D + tpl[m.end(1):])

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2: sys.exit(__doc__)
    main(a[0], a[1], a[2] if len(a) > 2 else 'bonus-unlock/index.html', a[3] if len(a) > 3 else 'assets/gate-public.json')

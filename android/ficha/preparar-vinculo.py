import argparse
import json
import re

parser = argparse.ArgumentParser(description="Genera el vínculo de Google Play para Atlas Vice City GTAVI.")
parser.add_argument("sha256", help="Huella del certificado de firma de aplicaciones de Google Play")
args = parser.parse_args()
fingerprint = args.sha256.upper()
if not re.fullmatch(r"(?:[A-F0-9]{2}:){31}[A-F0-9]{2}", fingerprint):
    parser.error("La huella SHA-256 debe tener 32 pares hexadecimales separados por dos puntos.")

print(json.dumps([{
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
        "namespace": "android_app",
        "package_name": "es.gta6espa.atlasleonida",
        "sha256_cert_fingerprints": [fingerprint],
    },
}], indent=2))

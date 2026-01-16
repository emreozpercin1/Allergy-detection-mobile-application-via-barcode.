from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

@app.route('/analyze', methods=['POST'])
def analyze_product():
    try:
        data = request.json
        barcode = str(data.get('barcode'))
        user_allergens = data.get('allergens', [])
        
        # OpenFoodFacts API İsteği
        url = f"https://world.openfoodfacts.org/api/v2/product/{barcode}.json"
        response = requests.get(url, timeout=5)
        product_data = response.json()
        
        # Ürün bulunamadıysa direkt Sarı Uyarı durumu
        if product_data.get('status') == 0:
            return jsonify({"name": "Ürün Bulunamadı", "status": "unknown", "safe": True})

        product = product_data.get('product', {})
        product_name = product.get('product_name', 'Bilinmeyen Ürün')
        
        # İçerik alanlarını topla
        ingredients = str(product.get('ingredients_text', '')).lower()
        ingredients_tr = str(product.get('ingredients_text_tr', '')).lower()
        allergen_tags = str(product.get('allergens_hierarchy', '')).lower()
        
        full_text = f"{ingredients} {ingredients_tr} {allergen_tags}".strip()
        
        # EĞER İÇERİK METNİ BOŞSA -> SARI UYARI (UNKNOWN)
        if not full_text:
            return jsonify({
                "name": product_name,
                "status": "unknown",
                "safe": True,
                "ingredients": ""
            })

        # Alerjen Kelime Havuzu
        allergen_keywords = {
            "milk": ["milk", "süt", "lactose", "laktoz", "peynir", "yoğurt", "butter", "krema", "kaymak"],
            "gluten": ["gluten", "wheat", "buğday", "un", "flour", "malt", "yulaf", "arpa"],
            "nuts": ["nut", "fıstık", "peanut", "hazelnut", "fındık", "badem", "almond", "ceviz"],
            "egg": ["egg", "yumurta", "albümin", "albumin"],
            "soy": ["soy", "soya", "lecithin", "lesitin"],
            "fish": ["fish", "balık", "deniz", "sea", "shrimp", "karides", "midye"]
        }
        
        found_allergens = []
        for allergen_id in user_allergens:
            keywords = allergen_keywords.get(allergen_id, [])
            for word in keywords:
                if word in full_text:
                    found_allergens.append(allergen_id)
                    break

        return jsonify({
            "name": product_name,
            "safe": len(found_allergens) == 0,
            "detected": found_allergens,
            "status": "success",
            "ingredients": full_text[:100]
        })
    except Exception as e:
        print(f"Hata: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
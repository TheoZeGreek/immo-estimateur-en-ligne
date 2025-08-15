from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

# Initialiser l'application Flask
app = Flask(__name__)
CORS(app)

# Charger et préparer le modèle au démarrage
def train_model():
    # Charger les données
    data = pd.read_csv('data.csv')

    # Séparer les features (X) et la cible (y)
    X = data.drop('price', axis=1)
    y = data['price']

    # Prétraitement pour les variables catégorielles
    categorical_features = ['property_type']
    one_hot_encoder = OneHotEncoder(handle_unknown='ignore')

    preprocessor = ColumnTransformer(
        transformers=[
            ('cat', one_hot_encoder, categorical_features)
        ],
        remainder='passthrough'
    )

    # Créer un pipeline avec le prétraitement et le modèle
    model = Pipeline(steps=[('preprocessor', preprocessor),
                            ('regressor', LinearRegression())])

    # Entraîner le modèle
    model.fit(X, y)
    return model

model = train_model()

@app.route('/estimate', methods=['POST'])
def estimate():
    try:
        # Récupérer les données de la requête
        input_data = request.get_json()

        # Convertir en DataFrame
        df = pd.DataFrame([input_data])

        # S'assurer que les colonnes sont dans le bon ordre
        # L'ordre doit correspondre à celui utilisé pour l'entraînement
        feature_order = ['postal_code', 'property_type', 'living_area', 'bedrooms', 'land_area']
        df = df[feature_order]

        # Prédire le prix
        prediction = model.predict(df)

        # Retourner le résultat
        return jsonify({'estimated_price': prediction[0]})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5001)

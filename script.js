document.addEventListener('DOMContentLoaded', function () {
    const propertyType = document.getElementById('property-type');
    const landAreaGroup = document.getElementById('land-area-group');
    const estimatorForm = document.getElementById('estimator-form');
    const resultContainer = document.getElementById('result-container');
    const estimatedPrice = document.getElementById('estimated-price');

    // Cacher/montrer la surface du terrain
    propertyType.addEventListener('change', function() {
        if (this.value === 'apartment') {
            landAreaGroup.style.display = 'none';
        } else {
            landAreaGroup.style.display = 'block';
        }
    });

    // Gérer la soumission du formulaire
    estimatorForm.addEventListener('submit', function(event) {
        event.preventDefault();

        // Récupérer les données du formulaire
        const formData = {
            postal_code: parseInt(document.getElementById('postal-code').value),
            property_type: document.getElementById('property-type').value,
            living_area: parseInt(document.getElementById('living-area').value),
            bedrooms: parseInt(document.getElementById('bedrooms').value),
            land_area: document.getElementById('property-type').value === 'house' ? parseInt(document.getElementById('land-area').value) || 0 : 0
        };

        // Envoyer les données au backend
        fetch('http://127.0.0.1:5001/estimate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.estimated_price) {
                // Afficher le résultat
                estimatedPrice.textContent = `${Math.round(data.estimated_price).toLocaleString('fr-BE')} €`;
                resultContainer.style.display = 'block';
            } else {
                // Gérer les erreurs
                estimatedPrice.textContent = "Erreur lors de l'estimation.";
                console.error('Error from backend:', data.error);
                resultContainer.style.display = 'block';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            estimatedPrice.textContent = "Impossible de contacter le serveur d'estimation.";
            resultContainer.style.display = 'block';
        });
    });
});

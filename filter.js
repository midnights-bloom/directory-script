document.addEventListener("DOMContentLoaded", function() {
    const nameInput = document.getElementById('celeb-name');
    const checkboxes = document.querySelectorAll('.directory-sidebar input[type="checkbox"]');
    const cards = document.querySelectorAll('.celeb-card');

    function filterCelebrities() {
        const nameQuery = nameInput ? nameInput.value.toLowerCase().trim() : "";
        
        const selectedGenders = Array.from(document.querySelectorAll('input[name="gender"]:checked')).map(cb => cb.value);
        const selectedEthnicities = Array.from(document.querySelectorAll('input[name="ethnicity"]:checked')).map(cb => cb.value);
        const selectedYears = Array.from(document.querySelectorAll('input[name="years"]:checked')).map(cb => cb.value);

        cards.forEach(card => {
            const cardGender = card.getAttribute('data-gender');
            const cardEthnicity = card.getAttribute('data-ethnicity');
            const cardYears = card.getAttribute('data-years');
            const cardName = card.querySelector('.celeb-name').textContent.toLowerCase();

            const matchesName = cardName.includes(nameQuery);
            const matchesGender = selectedGenders.length === 0 || selectedGenders.includes(cardGender);
            const matchesEthnicity = selectedEthnicities.length === 0 || selectedEthnicities.includes(cardEthnicity);
            const matchesYears = selectedYears.length === 0 || selectedYears.includes(cardYears);

            if (matchesName && matchesGender && matchesEthnicity && matchesYears) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    if (nameInput) {
        nameInput.addEventListener('input', filterCelebrities);
    }

    checkboxes.forEach(cb => {
        cb.addEventListener('change', filterCelebrities);
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const grid = document.querySelector('.celebrity-grid');
    const nameInput = document.getElementById('celeb-name');
    const checkboxes = document.querySelectorAll('.directory-sidebar input[type="checkbox"]');

    // 1. Tri alphabétique automatique des cartes au chargement
    if (grid) {
        const cardsArray = Array.from(grid.querySelectorAll('.celeb-card'));

        cardsArray.sort(function (a, b) {
            const nameA = (a.getAttribute('data-sort-name') || a.querySelector('.celeb-name').textContent)
                .replace(/gallery/i, '')
                .trim();
            const nameB = (b.getAttribute('data-sort-name') || b.querySelector('.celeb-name').textContent)
                .replace(/gallery/i, '')
                .trim();

            return nameA.localeCompare(nameB, 'fr', { sensitivity: 'base' });
        });

        cardsArray.forEach(card => grid.appendChild(card));
    }

    const cards = document.querySelectorAll('.celeb-card');

    // 2. Filtrage
    function filterCelebrities() {
        const nameQuery = nameInput ? nameInput.value.toLowerCase().trim() : "";

        const selectedGenders = Array.from(document.querySelectorAll('input[name="gender"]:checked')).map(cb => cb.value);
        const selectedYears = Array.from(document.querySelectorAll('input[name="years"]:checked')).map(cb => cb.value);

        cards.forEach(card => {
            const cardGender = card.getAttribute('data-gender');
            const cardYears = card.getAttribute('data-years');
            const cardName = card.querySelector('.celeb-name').textContent.toLowerCase();

            const matchesName = cardName.includes(nameQuery);
            const matchesGender = selectedGenders.length === 0 || selectedGenders.includes(cardGender);
            const matchesYears = selectedYears.length === 0 || selectedYears.includes(cardYears);

            if (matchesName && matchesGender && matchesYears) {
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

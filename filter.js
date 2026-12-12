document.addEventListener("DOMContentLoaded", function () {
    const grid = document.querySelector('.celebrity-grid');
    const nameInput = document.getElementById('celeb-name');
    const searchBtn = document.getElementById('search-btn');

    if (!grid) return;

    // 1. Tri alphabétique automatique des cartes au chargement
    const cardsArray = Array.from(grid.querySelectorAll('.celeb-card'));

    cardsArray.sort(function (a, b) {
        const nameA = (a.getAttribute('data-sort-name') || a.querySelector('.celeb-name').textContent.split('\n')[0])
            .replace(/gallery/i, '')
            .trim();
        const nameB = (b.getAttribute('data-sort-name') || b.querySelector('.celeb-name').textContent.split('\n')[0])
            .replace(/gallery/i, '')
            .trim();

        return nameA.localeCompare(nameB, 'fr', { sensitivity: 'base' });
    });

    cardsArray.forEach(card => grid.appendChild(card));

    // 2. Gestion libre de "all" et des autres cases par groupe
    function setupAllToggle(groupName) {
        const groupCheckboxes = Array.from(document.querySelectorAll('input[name="' + groupName + '"]'));
        const allCheckbox = groupCheckboxes.find(cb => cb.value === 'all');
        const specificCheckboxes = groupCheckboxes.filter(cb => cb.value !== 'all');

        if (!allCheckbox) return;

        allCheckbox.addEventListener('change', function () {
            if (allCheckbox.checked) {
                specificCheckboxes.forEach(cb => {
                    cb.checked = false;
                });
            }
            filterCelebrities();
        });

        specificCheckboxes.forEach(cb => {
            cb.addEventListener('change', function () {
                if (cb.checked) {
                    allCheckbox.checked = false;
                }
                filterCelebrities();
            });
        });
    }

    // 3. Filtrage des cartes
    function filterCelebrities() {
        const cards = grid.querySelectorAll('.celeb-card');
        const nameQuery = nameInput ? nameInput.value.toLowerCase().trim() : "";

        const allGenderEl = document.querySelector('input[name="gender"][value="all"]');
        const allGenderChecked = allGenderEl ? allGenderEl.checked : false;

        const selectedGenders = Array.from(document.querySelectorAll('input[name="gender"]:checked'))
            .map(cb => cb.value.toLowerCase())
            .filter(val => val !== 'all');

        const allYearsEl = document.querySelector('input[name="years"][value="all"]');
        const allYearsChecked = allYearsEl ? allYearsEl.checked : false;

        const selectedYears = Array.from(document.querySelectorAll('input[name="years"]:checked'))
            .map(cb => cb.value.toLowerCase())
            .filter(val => val !== 'all');

        cards.forEach(card => {
            const cardGender = (card.getAttribute('data-gender') || '').toLowerCase().trim();
            const cardYears = (card.getAttribute('data-years') || '').toLowerCase().trim();
            const cardNameEl = card.querySelector('.celeb-name');
            const cardName = cardNameEl ? cardNameEl.textContent.toLowerCase() : "";

            const matchesName = nameQuery === "" || cardName.includes(nameQuery);
            const matchesGender = allGenderChecked || selectedGenders.length === 0 || selectedGenders.includes(cardGender);
            const matchesYears = allYearsChecked || selectedYears.length === 0 || selectedYears.includes(cardYears);

            card.style.display = (matchesName && matchesGender && matchesYears) ? '' : 'none';
        });
    }

    setupAllToggle('gender');
    setupAllToggle('years');

    if (nameInput) {
        nameInput.addEventListener('input', filterCelebrities);
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', function (e) {
            e.preventDefault();
            filterCelebrities();
        });
    }

    filterCelebrities();
});

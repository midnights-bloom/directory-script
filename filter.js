document.addEventListener("DOMContentLoaded", function () {
    const grid = document.querySelector(".celebrity-grid");
    const nameInput = document.getElementById("celeb-name");
    const searchBtn = document.getElementById("search-btn");

    if (!grid) return;

    // 1. Tri alphabétique automatique au chargement
    const cardsArray = Array.from(grid.querySelectorAll(".celeb-card"));
    cardsArray.sort(function (a, b) {
        const nameAEl = a.querySelector(".celeb-name");
        const nameBEl = b.querySelector(".celeb-name");
        const nameA = (a.getAttribute("data-sort-name") || (nameAEl && nameAEl.firstChild ? nameAEl.firstChild.textContent : "")).trim();
        const nameB = (b.getAttribute("data-sort-name") || (nameBEl && nameBEl.firstChild ? nameBEl.firstChild.textContent : "")).trim();
        return nameA.localeCompare(nameB, "fr", { sensitivity: "base" });
    });
    cardsArray.forEach(function (card) {
        grid.appendChild(card);
    });

    // 2. Gestion libre de "all" et des autres cases par groupe
    ["gender", "years"].forEach(function (groupName) {
        const allBox = document.querySelector('input[name="' + groupName + '"][value="all"]');
        const otherBoxes = Array.from(document.querySelectorAll('input[name="' + groupName + '"]:not([value="all"])'));

        if (allBox) {
            allBox.addEventListener("change", function () {
                if (allBox.checked) {
                    otherBoxes.forEach(function (box) {
                        box.checked = false;
                    });
                }
                filterCelebrities();
            });
        }

        otherBoxes.forEach(function (box) {
            box.addEventListener("change", function () {
                if (box.checked && allBox) {
                    allBox.checked = false;
                }
                filterCelebrities();
            });
        });
    });

    // 3. Filtrage
    function filterCelebrities() {
        const cards = Array.from(grid.querySelectorAll(".celeb-card"));
        const nameQuery = nameInput ? nameInput.value.toLowerCase().trim() : "";

        const genderAll = document.querySelector('input[name="gender"][value="all"]');
        const selectedGenders = Array.from(document.querySelectorAll('input[name="gender"]:checked'))
            .map(function (cb) { return cb.value.toLowerCase().trim(); })
            .filter(function (val) { return val !== "all"; });

        const yearsAll = document.querySelector('input[name="years"][value="all"]');
        const selectedYears = Array.from(document.querySelectorAll('input[name="years"]:checked'))
            .map(function (cb) { return cb.value.toLowerCase().trim(); })
            .filter(function (val) { return val !== "all"; });

        const allowAllGenders = (genderAll && genderAll.checked) || selectedGenders.length === 0;
        const allowAllYears = (yearsAll && yearsAll.checked) || selectedYears.length === 0;

        cards.forEach(function (card) {
            const cardGender = (card.getAttribute("data-gender") || "").toLowerCase().trim();
            const cardYears = (card.getAttribute("data-years") || "").toLowerCase().trim();

            const nameEl = card.querySelector(".celeb-name");
            const rawName = nameEl && nameEl.firstChild ? nameEl.firstChild.textContent : "";
            const cardName = rawName.toLowerCase().trim();

            const matchesName =
                nameQuery === "" ||
                cardName.split(/\s+/).some(function (word) {
                    return word.startsWith(nameQuery);
                });

            const matchesGender = allowAllGenders || selectedGenders.includes(cardGender);
            const matchesYears = allowAllYears || selectedYears.includes(cardYears);

            card.style.display = (matchesName && matchesGender && matchesYears) ? "" : "none";
        });
    }

    if (nameInput) {
        nameInput.addEventListener("input", filterCelebrities);
    }

    if (searchBtn) {
        searchBtn.addEventListener("click", function (e) {
            e.preventDefault();
            filterCelebrities();
        });
    }

    filterCelebrities();
});

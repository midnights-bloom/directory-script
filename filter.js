document.addEventListener("DOMContentLoaded", function () {
    const grid = document.querySelector(".celebrity-grid");
    const nameInput = document.getElementById("celeb-name");
    const searchBtn = document.getElementById("search-btn");
    const resetBtn = document.getElementById("reset-filters");
    const minSlider = document.getElementById("age-min");
    const maxSlider = document.getElementById("age-max");
    const ageDisplay = document.getElementById("age-display");
    const sliderRange = document.getElementById("slider-range");
    const rangeSliderEl = document.querySelector(".range-slider");

    if (!grid) return;

    function getCardName(card) {
        const fcNameEl = card.querySelector(".fcname");
        if (fcNameEl) return fcNameEl.textContent.trim();
        const nameEl = card.querySelector(".celeb-name");
        return (nameEl && nameEl.firstChild ? nameEl.firstChild.textContent : "").trim();
    }

    function calculateAge(dobString, dodString) {
        if (!dobString) return null;
        const dob = new Date(dobString + "T00:00:00");
        if (Number.isNaN(dob.getTime())) return null;

        let endDate = new Date();
        if (dodString) {
            const dod = new Date(dodString + "T00:00:00");
            if (!Number.isNaN(dod.getTime())) {
                endDate = dod;
            }
        }

        let age = endDate.getFullYear() - dob.getFullYear();
        const monthDiff = endDate.getMonth() - dob.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && endDate.getDate() < dob.getDate())) {
            age--;
        }
        return age;
    }

    function updateAgeSlider() {
        if (!minSlider || !maxSlider) {
            return { minAge: 0, maxAge: 999 };
        }

        const minBound = parseInt(minSlider.min, 10);
        const maxBound = parseInt(minSlider.max, 10);
        let minVal = parseInt(minSlider.value, 10);
        let maxVal = parseInt(maxSlider.value, 10);

        if (minVal > maxVal) {
            [minVal, maxVal] = [maxVal, minVal];
        }

        if (sliderRange) {
            const leftPercent = ((minVal - minBound) / (maxBound - minBound)) * 100;
            const rightPercent = ((maxVal - minBound) / (maxBound - minBound)) * 100;
            sliderRange.style.left = leftPercent + "%";
            sliderRange.style.width = (rightPercent - leftPercent) + "%";
        }

        if (ageDisplay) {
            ageDisplay.textContent = minVal + " – " + maxVal;
        }

        return { minAge: minVal, maxAge: maxVal };
    }

    // 1. Tri alphabétique automatique au chargement
    const cardsArray = Array.from(grid.querySelectorAll(".celeb-card"));
    cardsArray.sort(function (a, b) {
        const nameA = (a.getAttribute("data-sort-name") || getCardName(a)).trim();
        const nameB = (b.getAttribute("data-sort-name") || getCardName(b)).trim();
        return nameA.localeCompare(nameB, "fr", { sensitivity: "base" });
    });
    cardsArray.forEach(function (card) {
        grid.appendChild(card);
    });

    // 2. Gestion libre de "all" et des autres cases par groupe
    ["content", "gender", "years"].forEach(function (groupName) {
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
        const { minAge, maxAge } = updateAgeSlider();

        const contentAll = document.querySelector('input[name="content"][value="all"]');
        const selectedContent = Array.from(document.querySelectorAll('input[name="content"]:checked'))
            .map(function (cb) { return cb.value.toLowerCase().trim(); })
            .filter(function (val) { return val !== "all"; });

        const genderAll = document.querySelector('input[name="gender"][value="all"]');
        const selectedGenders = Array.from(document.querySelectorAll('input[name="gender"]:checked'))
            .map(function (cb) { return cb.value.toLowerCase().trim(); })
            .filter(function (val) { return val !== "all"; });

        const yearsAll = document.querySelector('input[name="years"][value="all"]');
        const selectedYears = Array.from(document.querySelectorAll('input[name="years"]:checked'))
            .map(function (cb) { return cb.value.toLowerCase().trim(); })
            .filter(function (val) { return val !== "all"; });

        const allowAllContent = (contentAll && contentAll.checked) || selectedContent.length === 0;
        const allowAllGenders = (genderAll && genderAll.checked) || selectedGenders.length === 0;
        const allowAllYears = (yearsAll && yearsAll.checked) || selectedYears.length === 0;

        cards.forEach(function (card) {
            const cardGender = (card.getAttribute("data-gender") || "").toLowerCase().trim();
            const cardYears = (card.getAttribute("data-years") || "").toLowerCase().trim();
            const cardName = getCardName(card).toLowerCase();
            const cardAge = calculateAge(card.getAttribute("data-dob"), card.getAttribute("data-dod"));

            const matchesName = nameQuery === "" || cardName.startsWith(nameQuery);
            const matchesContent = allowAllContent || selectedContent.some(function (type) {
                return (card.getAttribute("data-" + type) || "").toLowerCase() === "true";
            });
            const matchesGender = allowAllGenders || selectedGenders.includes(cardGender);
            const matchesYears = allowAllYears || selectedYears.includes(cardYears);
            const matchesAge = cardAge === null || (cardAge >= minAge && cardAge <= maxAge);

            card.style.display = (matchesName && matchesContent && matchesGender && matchesYears && matchesAge) ? "" : "none";
        });
    }

    if (nameInput) {
        nameInput.addEventListener("input", filterCelebrities);
    }

    if (minSlider) {
        minSlider.addEventListener("input", filterCelebrities);
    }

    if (maxSlider) {
        maxSlider.addEventListener("input", filterCelebrities);
    }

    if (rangeSliderEl && minSlider && maxSlider) {
        rangeSliderEl.addEventListener("click", function (e) {
            const rect = rangeSliderEl.getBoundingClientRect();
            if (rect.width === 0) return;

            const minBound = parseInt(minSlider.min, 10);
            const maxBound = parseInt(minSlider.max, 10);
            const step = parseInt(minSlider.step, 10) || 1;

            const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
            const rawValue = minBound + ratio * (maxBound - minBound);
            const clickedValue = Math.min(
                Math.max(Math.round(rawValue / step) * step, minBound),
                maxBound
            );

            const currentMin = parseInt(minSlider.value, 10);
            const currentMax = parseInt(maxSlider.value, 10);

            const distToMin = Math.abs(clickedValue - currentMin);
            const distToMax = Math.abs(clickedValue - currentMax);

            if (distToMin < distToMax) {
                minSlider.value = clickedValue;
                minSlider.dispatchEvent(new Event("input", { bubbles: true }));
            } else if (distToMax < distToMin) {
                maxSlider.value = clickedValue;
                maxSlider.dispatchEvent(new Event("input", { bubbles: true }));
            } else {
                if (clickedValue <= currentMin) {
                    minSlider.value = clickedValue;
                    minSlider.dispatchEvent(new Event("input", { bubbles: true }));
                } else {
                    maxSlider.value = clickedValue;
                    maxSlider.dispatchEvent(new Event("input", { bubbles: true }));
                }
            }
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener("click", function (e) {
            e.preventDefault();
            filterCelebrities();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", function () {
            if (nameInput) {
                nameInput.value = "";
            }

            document.querySelectorAll('.directory-sidebar input[type="checkbox"]').forEach(function (box) {
                box.checked = false;
            });

            if (minSlider) {
                minSlider.value = minSlider.min || 0;
            }
            if (maxSlider) {
                maxSlider.value = maxSlider.max || 100;
            }

            filterCelebrities();
        });
    }

    filterCelebrities();
});

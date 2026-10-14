/**
 * Feed autocomplete fields with wp page titles
 */
document.addEventListener("DOMContentLoaded", function () {
  const inputs = document.querySelectorAll(".swiffle_wp_pages_autocomplete");

  inputs.forEach(inputField => {
    // Ensure uniq id
    if (!inputField.id) {
      inputField.id = "swiffle_autocomplete_" + Math.random().toString(36).slice(2, 11);
    }

    inputField.addEventListener("input", function () {
      const query = inputField.value;
      if (query.length < 2) return;

      const pagesEndpoint = (window.SwiffleAdmREST && window.SwiffleAdmREST.pagesEndpoint) || "/wp-json/wp/v2/pages";
      fetch(`${pagesEndpoint}?status=publish&orderby=title&order=asc&search=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(pages => {
          // Remove previous selection
          inputField.parentNode.querySelectorAll(".swiffle_adm_autocomplete-list").forEach(el => el.remove());

          // Manual filtering
          pages = pages.filter(p => p.title.rendered.toLowerCase().startsWith(query.toLowerCase()));

          let dropdown = document.createElement("ul");
          dropdown.className = "swiffle_adm_autocomplete-list";
          dropdown.dataset.inputId = inputField.id;

          pages.forEach(page => {
            let listItem = document.createElement("li");
            listItem.textContent = page.title.rendered;
            listItem.dataset.id = page.id;
            dropdown.appendChild(listItem);
          });

          inputField.parentNode.appendChild(dropdown);
        });
    });
  });

  // Dropdown click
  document.addEventListener("click", function (event) {
    if (event.target.matches(".swiffle_adm_autocomplete-list li")) {
      const dropdown = event.target.closest(".swiffle_adm_autocomplete-list");
      const inputId = dropdown.dataset.inputId;
      const inputField = document.getElementById(inputId);

      if (inputField) {
        inputField.value = event.target.textContent;
        dropdown.remove();
      }
    } else {
      // Off field click
      document.querySelectorAll(".swiffle_adm_autocomplete-list").forEach(el => el.remove());
    }
  });
});

document.addEventListener('DOMContentLoaded', function () {
    var rowsContainer = document.getElementById('swiffle-remote-url-rows');
    var template = document.getElementById('swiffle-remote-url-row-template');
    var addButton = document.getElementById('swiffle-add-url-row');
    if (!rowsContainer || !template || !addButton) return;

    var rowCounter = rowsContainer.children.length;
    addButton.addEventListener('click', function () {
        var rowKey = 'n' + (rowCounter++);
        var fragment = template.content.cloneNode(true);
        fragment.querySelectorAll('[data-name-template]').forEach(function (field) {
            field.name = field.dataset.nameTemplate.replace('%KEY%', rowKey);
            field.removeAttribute('data-name-template');
        });
        rowsContainer.appendChild(fragment);
    });

    document.addEventListener('click', function (event) {
        if (event.target.matches('.swiffle-remove-url-row')) {
            var row = event.target.closest('.swiffle-remote-url-row');
            if (row && row.parentNode) {
                row.parentNode.removeChild(row);
            }
        }
    });
});

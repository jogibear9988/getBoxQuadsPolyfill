const methods = ['getBoxQuads', 'convertPointFromNode', 'convertRectFromNode', 'convertQuadFromNode'];
const types = [Element, Text, Document];
const results = document.querySelector('#results');
let count = 0;
for (const method of methods) {
    const row = results.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = method + '()';
    row.append(label);
    for (const type of types) {
        const available = typeof type.prototype[method] === 'function';
        const cell = row.insertCell();
        cell.textContent = available ? '✓' : '–';
        cell.setAttribute('aria-label', available ? 'Available' : 'Missing');
        if (available) {
            cell.className = 'yes';
            count++;
        }
    }
}
document.querySelector('#summary').textContent =
    `${count} of ${methods.length * types.length} checks passed. ✓ Available · – Missing`;

const stage = document.querySelector('#stage');
const card = document.querySelector('#card');
const flip = document.querySelector('#flip');
const drawing = document.querySelector('#drawing');
let degrees = -24;

function draw() {
    const origin = stage.getBoundingClientRect();
    const bounds = card.getBoundingClientRect();
    const rect = drawing.querySelector('rect');
    rect.setAttribute('x', bounds.left - origin.left);
    rect.setAttribute('y', bounds.top - origin.top);
    rect.setAttribute('width', bounds.width);
    rect.setAttribute('height', bounds.height);

    // Independent corner markers keep the comparison usable without a polyfill.
    const quad = card.getBoxQuads?.()[0];
    const corners = quad ? [quad.p1, quad.p2, quad.p3, quad.p4]
        : Array.from(card.querySelectorAll('i'), marker => marker.getBoundingClientRect());
    const points = corners.map(({ x, y }) => [x - origin.left, y - origin.top]);
    drawing.querySelector('polygon').setAttribute('points', points.join(' '));
    drawing.querySelectorAll('g').forEach((group, i) => {
        const [x, y] = points[i];
        group.setAttribute('transform', `translate(${x} ${y})`);
        group.querySelector('text').setAttribute('x', i === 0 || i === 3 ? -21 : 21);
        group.querySelector('text').setAttribute('y', i < 2 ? -7 : 16);
    });
    document.querySelector('#mode').textContent = quad
        ? 'Measured with getBoxQuads().' : 'Measured with four corner markers.';
    document.querySelector('#angle').textContent = (degrees < 0 ? '−' : '+') + Math.abs(degrees) + '°';
    document.querySelector('#size').textContent =
        Math.round(bounds.width) + ' × ' + Math.round(bounds.height) + ' px';
}

flip.addEventListener('click', () => {
    degrees *= -1;
    card.style.transform = `translate(-50%,-50%) rotate(${degrees}deg)`;
    draw();
});
flip.disabled = false;
new ResizeObserver(draw).observe(stage);
draw();

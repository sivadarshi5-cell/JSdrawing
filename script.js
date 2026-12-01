const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const shape = document.getElementById("shape");
const color = document.getElementById("color");
const width = document.getElementById("width");
const widthValue = document.getElementById("widthValue");
const clearBtn = document.getElementById("clear");
const downloadBtn = document.getElementById("download");

let isDrawing = false;
let startX = 0;
let startY = 0;
let snapshot = null;

// Update line width display
width.addEventListener("input", () => {
    widthValue.textContent = width.value + " px";
});

// Get correct mouse or touch position
function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
}

// Start drawing
canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();

    isDrawing = true;
    canvas.setPointerCapture(event.pointerId);

    const pos = getPosition(event);

    startX = pos.x;
    startY = pos.y;

    ctx.beginPath();
    ctx.moveTo(startX, startY);

    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
});

// Draw shapes
canvas.addEventListener("pointermove", (event) => {
    if (!isDrawing) return;

    event.preventDefault();

    const pos = getPosition(event);

    const currentX = pos.x;
    const currentY = pos.y;

    const selectedShape = shape.value;

    if (selectedShape === "pencil" || selectedShape === "eraser") {

        ctx.lineTo(currentX, currentY);

        ctx.lineWidth = selectedShape === "eraser"
            ? 25
            : Number(width.value);

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.strokeStyle = selectedShape === "eraser"
            ? "#ffffff"
            : color.value;

        ctx.stroke();

    } else {

        ctx.putImageData(snapshot, 0, 0);

        ctx.beginPath();
        ctx.strokeStyle = color.value;
        ctx.lineWidth = Number(width.value);

        if (selectedShape === "line") {

            ctx.moveTo(startX, startY);
            ctx.lineTo(currentX, currentY);

        } else if (selectedShape === "rectangle") {

            ctx.rect(
                startX,
                startY,
                currentX - startX,
                currentY - startY
            );

        } else if (selectedShape === "circle") {

            const radius = Math.sqrt(
                Math.pow(currentX - startX, 2) +
                Math.pow(currentY - startY, 2)
            );

            ctx.arc(startX, startY, radius, 0, Math.PI * 2);
        }

        ctx.stroke();
    }
});

// Stop drawing
function stopDrawing() {
    if (!isDrawing) return;

    isDrawing = false;
    snapshot = null;
    ctx.closePath();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

// Clear canvas
clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// Download drawing
downloadBtn.addEventListener("click", () => {
    const link = document.createElement("a");

    link.download = "my-drawing.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});
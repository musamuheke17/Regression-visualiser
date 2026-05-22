// Global variables
let x = [];
let y = [];
let chart;

// Csv upload listener 

document.getElementById("fileInput").addEventListener("change", function(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(e) {
        const text = e.target.result;
        parseCSV(text);
    };

    reader.readAsText(file);
});

// Csv parser 

function applyColumns() {
    let xIndex = document.getElementById("xSelect").value;
    let yIndex = document.getElementById("ySelect").value;

    x = [];
    y = [];

    rawData.forEach(row => {
        let xVal = parseFloat(row[xIndex]);
        let yVal = parseFloat(row[yIndex]);

        // Only keep valid numeric values
        if (!isNaN(xVal) && !isNaN(yVal)) {
            x.push(xVal);
            y.push(yVal);
        }
    });

    if (x.length === 0 || y.length === 0) {
        alert("Selected columns are not numeric or contain invalid data.");
        return;
    }

    console.log("X:", x.slice(0,5));
    console.log("Y:", y.slice(0,5));

    drawChart();
}

// Regression logic 

function linearRegression(x, y) {
    let n = x.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

    for (let i = 0; i < n; i++) {
        sumX += x[i];
        sumY += y[i];
        sumXY += x[i] * y[i];
        sumXX += x[i] * x[i];
    }

    let slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    let intercept = (sumY - slope * sumX) / n;

    return { slope, intercept };
}

//  Chart drawing 

function drawChart() {
    if (x.length === 0) return;

    let ctx = document.getElementById('chart').getContext('2d');
    let model = linearRegression(x, y);

    let regressionLine = x.map(val => model.slope * val + model.intercept);

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [
                {
                    label: 'Data Points',
                    data: x.map((val, i) => ({ x: val, y: y[i] }))
                },
                {
                    label: 'Regression Line',
                    data: x.map((val, i) => ({ x: val, y: regressionLine[i] })),
                    type: 'line'
                }
            ]
        }
    });
}

// Prediction function 

function predict() {
    let input = document.getElementById("inputX").value;
    let model = linearRegression(x, y);

    let prediction = model.slope * input + model.intercept;

    document.getElementById("result").innerText =
        "Predicted Y: " + prediction.toFixed(2);
}


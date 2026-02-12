// =====================================================
// Upload Page Logic (Drag, Drop, Browse, Analyze)
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    const dropZone = document.getElementById("drop-zone");
    const fileInput = document.getElementById("file");
    const fileInfo = document.getElementById("file-info");
    const analyzeBtn = document.getElementById("analyze-btn");
    const loadingBox = document.getElementById("loading");


    // -----------------------------------
    // Open File Browser on Click
    // -----------------------------------
    dropZone.addEventListener("click", () => {
        fileInput.click();
    });


    // -----------------------------------
    // Show Selected File Name
    // -----------------------------------
    fileInput.addEventListener("change", () => {

        if (fileInput.files.length > 0) {

            fileInfo.innerHTML =
                `<i class="ri-file-text-line"></i> 
                 ${fileInput.files[0].name}`;

        }
    });


    // -----------------------------------
    // Drag Over Effect
    // -----------------------------------
    dropZone.addEventListener("dragover", (e) => {

        e.preventDefault();

        dropZone.style.background = "#dbeafe";
        dropZone.style.borderColor = "#0284c7";
    });


    // -----------------------------------
    // Drag Leave
    // -----------------------------------
    dropZone.addEventListener("dragleave", () => {

        dropZone.style.background = "#f8fafc";
        dropZone.style.borderColor = "#0ea5e9";
    });


    // -----------------------------------
    // Drop File
    // -----------------------------------
    dropZone.addEventListener("drop", (e) => {

        e.preventDefault();

        dropZone.style.background = "#f8fafc";
        dropZone.style.borderColor = "#0ea5e9";

        if (e.dataTransfer.files.length > 0) {

            fileInput.files = e.dataTransfer.files;

            fileInfo.innerHTML =
                `<i class="ri-file-text-line"></i> 
                 ${e.dataTransfer.files[0].name}`;
        }

    });


    // -----------------------------------
    // Analyze Button Click
    // -----------------------------------
    analyzeBtn.addEventListener("click", analyzeFile);


    // -----------------------------------
    // Main Analyze Function
    // -----------------------------------
    async function analyzeFile() {

        if (!fileInput.files.length) {

            alert("Please select a CSV file first.");
            return;
        }


        const file = fileInput.files[0];

        const formData = new FormData();

        formData.append("file", file);


        // Show Loader
        loadingBox.style.display = "flex";

        analyzeBtn.disabled = true;
        analyzeBtn.style.opacity = "0.7";


        try {

            const response = await fetch("/predict", {
                method: "POST",
                body: formData
            });


            const data = await response.json();


            if (data.status === "success") {

                // Save result
                localStorage.setItem("result", JSON.stringify(data));

                // Redirect
                window.location.href = "/dashboard";

            }
            else {

                alert(data.message || "Analysis failed");

                loadingBox.style.display = "none";
                analyzeBtn.disabled = false;
                analyzeBtn.style.opacity = "1";
            }

        }
        catch (error) {

            console.error(error);

            alert("Server Error. Try again.");

            loadingBox.style.display = "none";
            analyzeBtn.disabled = false;
            analyzeBtn.style.opacity = "1";
        }

    }

});

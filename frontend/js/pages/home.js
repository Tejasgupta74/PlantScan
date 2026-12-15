import { createNavbar } from '../components/navbar.js';
import { getCurrentUser, analyzeImage, downloadReport } from '../services/api.js';

/**
 * Dynamically renders the Home / PlantScan interface using pure Vanilla DOM APIs.
 * @param {HTMLElement} rootContainer The DOM element to render into.
 */
export function renderHomePage(rootContainer) {
  rootContainer.innerHTML = '';
  document.body.className = '';

  // 1. Navbar
  const navbar = createNavbar();
  rootContainer.appendChild(navbar);

  // 2. Main Container
  const container = document.createElement('div');
  container.className = 'container';

  // --- Hero Section ---
  const hero = document.createElement('section');
  hero.className = 'hero';
  hero.innerHTML = `
    <div>
      <h1>Discover Your Plant's Secret with AI</h1>
      <p class="description">Upload a photo and instantly get species ID, health checks, and personalized care tips. Professional-grade plant analysis at your fingertips.</p>
      <button class="hero-cta" id="heroAnalyzeBtn"><i class="fas fa-play-circle"></i> Start Analyzing</button>
    </div>
    <div style="background:linear-gradient(135deg,var(--green-50) 0%,rgba(39,174,96,0.05) 100%);border-radius:20px;border:1px solid var(--border);min-height:400px;display:flex;align-items:center;justify-content:center;overflow:hidden">
      <div id="heroVisual" style="text-align:center;color:var(--text-400);width:100%;height:100%;display:flex;align-items:center;justify-content:center">
        <div style="color:var(--green-600)">
          <i class="fas fa-leaf" style="font-size:64px;margin-bottom:12px;display:block"></i>
          <p style="font-size:16px;font-weight:500">Your plant preview appears here</p>
        </div>
      </div>
    </div>
  `;
  container.appendChild(hero);

  // --- Upload Section ---
  const uploadSection = document.createElement('section');
  uploadSection.id = 'uploadSection';
  uploadSection.className = 'upload-section';
  uploadSection.innerHTML = `
    <div class="upload-header">
      <h2>Upload & Analyze</h2>
      <div class="language-field">
        <label for="reportLanguage"><i class="fas fa-globe"></i> Report Language</label>
        <select id="reportLanguage" name="language" form="uploadForm" aria-label="Report Language">
          <option value="en" selected>English</option>
          <option value="hi">Hindi (हिन्दी)</option>
          <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
          <option value="es">Spanish (Español)</option>
          <option value="fr">French (Français)</option>
          <option value="de">German (Deutsch)</option>
          <option value="ta">Tamil (தமிழ்)</option>
        </select>
      </div>
    </div>
    <form id="uploadForm" enctype="multipart/form-data">
      <div class="upload-card" id="dropArea">
        <i class="fas fa-cloud-upload-alt upload-icon"></i>
        <p class="upload-text">Drag & drop your plant image here</p>
        <p class="upload-hint">or click to browse (JPG, PNG — up to 10 MB)</p>
        <input type="file" name="image" accept="image/*" id="imageInput" />
        <img id="imagePreview" alt="Plant preview" />
      </div>
      <button type="submit" id="analyzeButton"><i class="fas fa-search"></i> Analyze Plant</button>
    </form>
    <div id="loading"><i class="fas fa-spinner fa-spin"></i> Analyzing your plant...</div>
    <div id="result"></div>
    <button id="downloadButton" style="margin:16px auto 0"><i class="fas fa-file-pdf"></i> Download PDF Report</button>
  `;
  container.appendChild(uploadSection);

  // --- How It Works Section ---
  const howWorks = document.createElement('section');
  howWorks.id = 'howWorks';
  howWorks.className = 'how-works';
  howWorks.innerHTML = `
    <h2>How It Works</h2>
    <div class="steps-grid">
      <div class="step"><div class="step-number">1</div><h3>Upload Photo</h3><p>Select a clear image of your plant from your device.</p></div>
      <div class="step"><div class="step-number">2</div><h3>AI Analysis</h3><p>Our AI instantly identifies species and health status.</p></div>
      <div class="step"><div class="step-number">3</div><h3>Get Insights</h3><p>Receive detailed care tips and recommendations.</p></div>
      <div class="step"><div class="step-number">4</div><h3>Export Report</h3><p>Download a professional PDF for your records.</p></div>
    </div>
  `;
  container.appendChild(howWorks);

  // --- Why PlantScan Section ---
  const whySection = document.createElement('section');
  whySection.innerHTML = `
    <h2>Why PlantScan?</h2>
    <div class="cards">
      <div class="card"><i class="fas fa-brain card-icon"></i><h3>AI-Powered</h3><p>Advanced machine learning for accurate plant identification and health assessment.</p></div>
      <div class="card"><i class="fas fa-bolt card-icon"></i><h3>Instant Results</h3><p>Get comprehensive analysis in seconds, not hours.</p></div>
      <div class="card"><i class="fas fa-lock card-icon"></i><h3>Private & Secure</h3><p>Your plant photos are never shared or stored without permission.</p></div>
      <div class="card"><i class="fas fa-file-pdf card-icon"></i><h3>Export Reports</h3><p>Download detailed PDF reports for documentation and sharing.</p></div>
    </div>
  `;
  container.appendChild(whySection);

  // --- Footer Section ---
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="footer-grid">
      <div>
        <div class="footer-brand"><i class="fas fa-leaf"></i> PlantScan</div>
        <p class="footer-desc">Identify plant species, inspect foliage health, and export structured care reports in 7 languages.</p>
      </div>
      <div>
        <h3>Quick Links</h3>
        <ul class="footer-links">
          <li><a href="#uploadSection">Analyze Plant</a></li>
          <li><a href="#howWorks">How It Works</a></li>
          <li><a href="/login">Login</a></li>
          <li><a href="/signup">Sign Up</a></li>
        </ul>
      </div>
      <div>
        <h3>Report Capabilities</h3>
        <ul class="footer-list">
          <li>English, Hindi, Punjabi &amp; Tamil</li>
          <li>Spanish, French &amp; German</li>
          <li>8-Section Care Breakdown</li>
          <li>Downloadable A4 PDF Reports</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; ${new Date().getFullYear()} PlantScan. All rights reserved.</span>
      <a href="#" class="footer-top-link" id="backToTopLink"><i class="fas fa-arrow-up"></i> Back to top</a>
    </div>
  `;
  container.appendChild(footer);

  rootContainer.appendChild(container);

  // --- DOM Interaction & Event Handlers ---
  attachHomeEventListeners(container);
}

function attachHomeEventListeners(container) {
  const imageInput = container.querySelector('#imageInput');
  const imagePreview = container.querySelector('#imagePreview');
  const uploadForm = container.querySelector('#uploadForm');
  const resultDiv = container.querySelector('#result');
  const loadingDiv = container.querySelector('#loading');
  const downloadButton = container.querySelector('#downloadButton');
  const dropArea = container.querySelector('#dropArea');
  const heroVisual = container.querySelector('#heroVisual');
  const heroAnalyzeBtn = container.querySelector('#heroAnalyzeBtn');
  const languageSelect = container.querySelector('#reportLanguage');

  let analysisResult = '';
  let analysisImage = '';
  let analysisLanguage = 'en';

  function handleImageUpload(file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      imagePreview.src = e.target.result;
      imagePreview.style.display = 'block';

      const heroImg = document.createElement('img');
      heroImg.src = e.target.result;
      heroImg.style.maxWidth = '100%';
      heroImg.style.maxHeight = '380px';
      heroImg.style.borderRadius = '16px';
      heroImg.style.boxShadow = '0 20px 48px rgba(15,23,42,0.08)';

      heroVisual.innerHTML = '';
      heroVisual.appendChild(heroImg);
    };
    reader.readAsDataURL(file);
  }

  dropArea.addEventListener('click', () => imageInput.click());

  dropArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropArea.style.borderColor = '#229954';
    dropArea.style.background = 'rgba(39,174,96,0.08)';
  });

  dropArea.addEventListener('dragleave', () => {
    dropArea.style.borderColor = 'var(--green-600)';
    dropArea.style.background = 'linear-gradient(135deg,var(--green-50) 0%,rgba(39,174,96,0.02) 100%)';
  });

  dropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      imageInput.files = e.dataTransfer.files;
      handleImageUpload(file);
    }
  });

  imageInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) handleImageUpload(file);
  });

  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const auth = await getCurrentUser();
      if (!auth.user) {
        alert('Please login to scan plants.');
        window.location.href = '/login';
        return;
      }
    } catch (err) {
      alert('Please login to scan plants.');
      window.location.href = '/login';
      return;
    }

    const formData = new FormData(e.target);
    const selectedLang = languageSelect ? languageSelect.value : 'en';
    formData.set('language', selectedLang);
    loadingDiv.style.display = 'block';
    resultDiv.style.display = 'none';
    resultDiv.innerHTML = '';
    downloadButton.style.display = 'none';

    try {
      const { data } = await analyzeImage(formData);
      if (data && data.result) {
        analysisResult = (data.result || '').replace(/\*/g, '');
        analysisImage = data.image;
        analysisLanguage = data.language || selectedLang;
        resultDiv.innerHTML = '<h3>Analysis Result</h3><p>' + analysisResult.replace(/\n/g, '<br>') + '</p>';
        resultDiv.style.display = 'block';
        downloadButton.style.display = 'inline-block';
      } else if (data && data.error) {
        resultDiv.innerHTML = '<p style="color:#c0392b"><strong>Error:</strong> ' + data.error + '</p>';
        resultDiv.style.display = 'block';
      }
    } catch (error) {
      resultDiv.innerHTML = '<p style="color:#c0392b"><strong>Error:</strong> ' + error.message + '</p>';
      resultDiv.style.display = 'block';
    } finally {
      loadingDiv.style.display = 'none';
    }
  });

  downloadButton.addEventListener('click', async () => {
    try {
      const auth = await getCurrentUser();
      if (!auth.user) {
        alert('Please login to download the report.');
        window.location.href = '/login';
        return;
      }
    } catch (err) {
      alert('Please login to download the report.');
      window.location.href = '/login';
      return;
    }

    if (!analysisResult) {
      alert('Please analyze a plant first before downloading the report.');
      return;
    }

    try {
      downloadButton.disabled = true;
      downloadButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating PDF...';
      const response = await downloadReport(analysisResult, analysisImage, analysisLanguage);
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        if (arrayBuffer && arrayBuffer.byteLength > 0) {
          const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.style.display = 'none';
          a.href = url;
          a.download = 'Plant_Analysis_Report.pdf';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            if (document.body.contains(a)) document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
          }, 300);
        }
      } else {
        const errorJson = await response.json().catch(() => ({}));
        alert(errorJson.error || 'Failed to generate the PDF report.');
      }
    } catch (err) {
      alert('Failed to generate the PDF report: ' + err.message);
    } finally {
      downloadButton.disabled = false;
      downloadButton.innerHTML = '<i class="fas fa-file-pdf"></i> Download PDF Report';
    }
  });

  if (heroAnalyzeBtn) {
    heroAnalyzeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      imageInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  const backToTopLink = container.querySelector('#backToTopLink');
  if (backToTopLink) {
    backToTopLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

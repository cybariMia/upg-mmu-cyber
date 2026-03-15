// script.js - Dynamic Logic and Interactivity

// --- GOOGLE SHEETS CONFIGURATION ---
// All data (About & Events) can now live in this ONE link!
const MAIN_DATA_SHEET_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSX4p9Mi0FqEUGAuA6zrmz87Mlp9ZJEUwYGcY0CaYyAnVfMb9tdcAYBZk6py4buC3n9dNPz8awZpftJ/pub?output=csv";
const MEMBERSHIP_SHEET_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vScvufcalKm77eiMyOCP95X9liqxBYXsFxHD2GUQMhVSApsrlFDi0IuHKwruYuX5sQx9FYOJ_CqbkFY/pub?output=csv";
const LEADERSHIP_SHEET_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSVo07S2dmkQ3-w6S-YPZFn3YIl1lGIzKW5OM3EDFwEyzp5USuoUbUDQSez7EmSYkNTFq6PM5DBv8BH/pub?output=csv";
const ALUMNI_SHEET_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vT9cY2hGxK3FSTepiUF2dgmYVfUWdLpNWfeUxzQBQRs1F80aqm4FjkCYX16Avli9AjS8eZ_ie55Flfs/pub?output=csv";

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Navigation & Mobile Menu ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');
    const navbar = document.querySelector('.navbar');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.innerHTML = navLinks.classList.contains('active') ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                hamburger.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
    });

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(11, 28, 61, 0.95)';
            navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
        } else {
            navbar.style.background = 'rgba(11, 28, 61, 0.85)';
            navbar.style.boxShadow = 'none';
        }
    });

    // --- ULTRA-ROBUST CSV PARSING UTILITY ---
    function parseCSV(text) {
        if (!text) return [];
        const result = [];
        let row = [];
        let field = '';
        let inQuotes = false;
        
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const nextChar = text[i + 1];

            if (char === '"') {
                if (inQuotes && nextChar === '"') { field += '"'; i++; } 
                else { inQuotes = !inQuotes; }
            } else if (char === ',' && !inQuotes) {
                row.push(field.trim());
                field = '';
            } else if ((char === '\r' || char === '\n') && !inQuotes) {
                if (field !== '' || row.length > 0) {
                    row.push(field.trim());
                    result.push(row);
                    field = '';
                    row = [];
                }
                if (char === '\r' && nextChar === '\n') i++;
            } else {
                field += char;
            }
        }
        if (field !== '' || row.length > 0) { row.push(field.trim()); result.push(row); }
        return result;
    }

    // --- DATA LOADING LOGIC ---
    async function loadWebsiteData() {
        try {
            const response = await fetch(MAIN_DATA_SHEET_CSV);
            const rawText = await response.text();
            const allRows = parseCSV(rawText);

            if (allRows.length === 0) return;

            // 1. Process "About" Content (Motto, Vision, Mission)
            // Look for Key/Value pairs anywhere in the sheet
            allRows.forEach(row => {
                const key = (row[0] || "").trim().toLowerCase();
                const val = (row[1] || "").trim();
                if (!val) return;

                if (key === 'motto') document.getElementById('hero-motto').innerText = `"${val}"`;
                if (key === 'vision' || key === 'vission') document.getElementById('vision-text').innerText = val;
                if (key === 'mission') document.getElementById('mission-text').innerText = val;
            });

            // 2. Process "Events" (Poster Cards)
            let eventHeaderIdx = allRows.findIndex(r => r.join('|').toLowerCase().includes("title"));
            if (eventHeaderIdx !== -1) {
                const headers = allRows[eventHeaderIdx];
                const events = allRows.slice(eventHeaderIdx + 1)
                    .filter(r => r.length >= 2 && r[0] !== "" && !['key', 'value', 'motto', 'vision', 'vission', 'mission', 'name'].includes(r[0].toLowerCase()))
                    .map(r => {
                        const obj = {};
                        headers.forEach((h, i) => obj[h.trim()] = r[i] || "");
                        return obj;
                    });
                renderEvents(events);
            }

            // 3. Process Hall of Fame (Ticker)
            try {
                if (ALUMNI_SHEET_CSV !== "PASTE_YOUR_ALUMNI_SHEET_CSV_LINK_HERE") {
                    const fameResp = await fetch(ALUMNI_SHEET_CSV);
                    const fameText = await fameResp.text();
                    const fameRows = parseCSV(fameText);
                    
                    let fameHeaderIdx = fameRows.findIndex(r => r.join('|').toLowerCase().includes("name"));
                    if (fameHeaderIdx !== -1) {
                        const headers = fameRows[fameHeaderIdx];
                        const legends = fameRows.slice(fameHeaderIdx + 1)
                            .filter(r => r.length >= 2 && r[0] !== "" && r[0] !== "Name")
                            .map(r => {
                                const obj = {};
                                headers.forEach((h, i) => obj[h.trim()] = r[i] || "");
                                return obj;
                            });
                        renderHallOfFame(legends);
                    }
                }
            } catch (err) {
                console.error("Hall of Fame data load fail:", err);
            }

            // 4. Process Leadership (Org Chart)
            try {
                const leadResp = await fetch(LEADERSHIP_SHEET_CSV);
                const leadText = await leadResp.text();
                const leadRows = parseCSV(leadText);
                
                const leaders = processComplexLeadershipCSV(leadRows);
                renderOrgChart(leaders);
            } catch (err) {
                console.error("Leadership data load fail:", err);
            }

            // 5. Process Hall of Fame (Ticker)
            try {
                // Using ALUMNI_SHEET_CSV for now as the Hall of Fame source
                if (ALUMNI_SHEET_CSV !== "PASTE_YOUR_ALUMNI_SHEET_CSV_LINK_HERE") {
                    const fameResp = await fetch(ALUMNI_SHEET_CSV);
                    const fameText = await fameResp.text();
                    const fameRows = parseCSV(fameText);
                    
                    let fameHeaderIdx = fameRows.findIndex(r => r.join('|').toLowerCase().includes("name"));
                    if (fameHeaderIdx !== -1) {
                        const headers = fameRows[fameHeaderIdx];
                        const legends = fameRows.slice(fameHeaderIdx + 1)
                            .filter(r => r.length >= 2 && r[0] !== "" && r[0] !== "Name")
                            .map(r => {
                                const obj = {};
                                headers.forEach((h, i) => obj[h.trim()] = r[i] || "");
                                return obj;
                            });
                        renderHallOfFame(legends);
                    }
                }
            } catch (err) {
                console.error("Hall of Fame data load fail:", err);
            }

        } catch (err) {
            console.error("Main data load fail:", err);
        }
    }

    // New helper to parse the specific 2-column division layout
    function processComplexLeadershipCSV(rows) {
        const leaders = [];
        
        // Helper to extract a leader object from a slice of a row
        const extractLeader = (rowSlice, division) => {
            if (!rowSlice || rowSlice.length < 2 || !rowSlice[0] || rowSlice[0].includes("TOTAL")) return null;
            
            // For Executives division, the first col is Role, second is Name, last is Faculty
            if (division === "EXECUTIVES") {
                return {
                    Role: rowSlice[0],
                    Name: rowSlice[1],
                    Faculty: rowSlice[6] || "",
                    ID: (rowSlice[2] || "").trim(),
                    ProfileLink: rowSlice[14] || "", 
                    Division: division,
                    Level: "1"
                };
            } else {
                return {
                    Role: "", // Only executives show roles
                    Name: rowSlice[0],
                    Faculty: rowSlice[5] || "",
                    ID: (rowSlice[1] || "").trim(),
                    ProfileLink: rowSlice[14] || "", 
                    Division: division,
                    Level: "2"
                };
            }
        };

        // Scan rows for division headers
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            
            // Check for Executives header (Left: Role, Executives (cols 0-6))
            if (row[0] === "ROLE" && row[1] === "EXECUTIVES") {
                // Process subsequent rows until an empty row or next header
                for (let j = i + 1; j < rows.length; j++) {
                    if (!rows[j][0] && !rows[j][1]) break;
                    const l = extractLeader(rows[j].slice(0, 7), "EXECUTIVES");
                    if (l) leaders.push(l);
                    
                    // Also check the Right side (PROTOCOL (5) (cols 8-13))
                    const r = extractLeader(rows[j].slice(8, 14), "PROTOCOL (5)");
                    if (r) leaders.push(r);
                }
            }
            
            // Check for other headers (e.g., ACTIVITY (4), MULTIMEDIA (3))
            if (row[1] && row[1].includes("(4)")) { // ACTIVITY
                const divLeft = row[1];
                const divRight = row[8] || "";
                
                for (let j = i + 1; j < rows.length; j++) {
                    if (rows[j][0] && rows[j][0].toLowerCase().includes("total")) break;
                    if (!rows[j][1] && !rows[j][8]) continue;

                    const l = extractLeader(rows[j].slice(1, 7), divLeft);
                    if (l) leaders.push(l);
                    
                    const r = extractLeader(rows[j].slice(8, 14), divRight);
                    if (r) leaders.push(r);
                }
            }

            // Check for MARKETING (6), LOGISTICS AND TECHNICAL (7)
            if (row[1] && row[1].includes("(6)")) {
                const divLeft = row[1];
                const divRight = row[8] || "";
                
                for (let j = i + 1; j < rows.length; j++) {
                    if (rows[j][1] && rows[j][1].toLowerCase().includes("total")) break;
                    if (!rows[j][1] && !rows[j][8]) continue;

                    const l = extractLeader(rows[j].slice(1, 7), divLeft);
                    if (l) leaders.push(l);
                    
                    const r = extractLeader(rows[j].slice(8, 14), divRight);
                    if (r) leaders.push(r);
                }
            }
        }
        
        return leaders;
    }

    function renderOrgChart(leaders) {
        const container = document.getElementById('org-chart-container');
        if (!container || leaders.length === 0) return;

        container.innerHTML = '';
        
        // Define specific ordering for the Executive division
        const executivePriority = {
            "president": 1,
            "vice president 1": 2,
            "vice president 2": 3,
            "secretary": 4,
            "treasurer": 5
        };

        // Group by Division
        const divisions = {};
        leaders.forEach(l => {
            const divName = l.Division || "Main";
            if (!divisions[divName]) divisions[divName] = [];
            divisions[divName].push(l);
        });

        // Ensure "Executive" or "Executives" comes first
        const sortedDivNames = Object.keys(divisions).sort((a, b) => {
            const nameA = a.toLowerCase();
            const nameB = b.toLowerCase();
            if (nameA.includes('exec')) return -1;
            if (nameB.includes('exec')) return 1;
            return nameA.localeCompare(nameB);
        });

        // Loop through each division
        sortedDivNames.forEach(divName => {
            const divSection = document.createElement('div');
            divSection.className = 'org-division fade-in appear';
            
            const divTitle = document.createElement('h3');
            divTitle.className = 'division-title';
            divTitle.innerText = divName;
            divSection.appendChild(divTitle);

            // Sort members within this division
            const members = divisions[divName].sort((a, b) => {
                const roleA = (a.Role || "").toLowerCase();
                const roleB = (b.Role || "").toLowerCase();
                
                // If it's the executive division, use the specific priority
                if (divName.toLowerCase().includes('exec')) {
                    const prioA = executivePriority[roleA] || 99;
                    const prioB = executivePriority[roleB] || 99;
                    if (prioA !== prioB) return prioA - prioB;
                }
                
                // Fallback to Level sorting
                const lvA = parseInt(a.Level || "99");
                const lvB = parseInt(b.Level || "99");
                return lvA - lvB;
            });

            // Group by Level within Division for the "tree" look
            const levels = {};
            members.forEach(l => {
                const lv = l.Level || "1";
                if (!levels[lv]) levels[lv] = [];
                levels[lv].push(l);
            });

            const sortedLevelKeys = Object.keys(levels).sort((a, b) => parseInt(a) - parseInt(b));

            sortedLevelKeys.forEach(lvKey => {
                const levelDiv = document.createElement('div');
                levelDiv.className = 'org-level';
                
                levels[lvKey].forEach(leader => {
                    // Try to use ImageURL from sheet, or fallback to StudentID.jpg
                    let imgSrc = leader.ImageURL || "";
                    if (!imgSrc && leader.ID) {
                        imgSrc = `${leader.ID}.jpg`;
                    }
                    
                    if (imgSrc && !imgSrc.startsWith('http')) {
                        imgSrc = `images/${imgSrc}`;
                    }

                    const imgHTML = imgSrc ? 
                        `<img src="${imgSrc}" alt="${leader.Name}" class="leader-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                         <div class="leader-placeholder" style="display:none;"><i class="fas fa-user-tie"></i></div>` :
                        `<div class="leader-placeholder"><i class="fas fa-user-tie"></i></div>`;

                    const nodeHTML = `
                        <div class="leader-node">
                            ${leader.ProfileLink ? `<a href="${leader.ProfileLink}" target="_blank" class="leader-link">` : ''}
                            <div class="leader-img-container">
                                ${imgHTML}
                            </div>
                            <div class="leader-info">
                                ${leader.Division.toLowerCase().includes('exec') ? `<p class="leader-role">${leader.Role}</p>` : ''}
                                <h3>${leader.Name} ${leader.Faculty ? `<span class="leader-faculty">(${leader.Faculty})</span>` : ''}</h3>
                            </div>
                            ${leader.ProfileLink ? `</a>` : ''}
                        </div>
                    `;
                    levelDiv.insertAdjacentHTML('beforeend', nodeHTML);
                });
                divSection.appendChild(levelDiv);
            });
            container.appendChild(divSection);
        });
    }

    function renderEvents(events) {
        const grid = document.getElementById('events-grid');
        if (!grid || events.length === 0) return;

        grid.innerHTML = '';
        events.forEach(event => {
            let img = event.ImageURL;
            if (!img || img === "") {
                if (event.InstagramLink && event.InstagramLink.includes('instagram.com/p/')) {
                    const cleanLink = event.InstagramLink.split('?')[0];
                    img = cleanLink.endsWith('/') ? cleanLink + 'media/?size=l' : cleanLink + '/media/?size=l';
                }
            }

            const cardHTML = `
                <a href="${event.InstagramLink}" target="_blank" class="upg-poster-card fade-in appear">
                    <img src="${img}" alt="${event.Title}" class="poster-img" 
                         onerror="this.onerror=null; this.parentElement.classList.add('broken-img'); this.style.display='none';">
                    <div class="poster-overlay"><span class="view-insta-btn"><i class="fab fa-instagram"></i> View on Instagram</span></div>
                    <div class="poster-placeholder-text"><span>${event.Title}</span></div>
                </a>
            `;
            grid.insertAdjacentHTML('beforeend', cardHTML);
        });
    }

    function renderHallOfFame(legends) {
        const track = document.getElementById('alumni-grid');
        if (!track || legends.length === 0) return;

        track.innerHTML = '';
        
        // We double the legends to create a seamless infinite scroll loop
        const listToRender = [...legends, ...legends];
        
        listToRender.forEach(legend => {
            const img = legend.ImageURL || `https://via.placeholder.com/150/0b1c3d/ffffff?text=${legend.Name.split(' ')[0]}`;
            const Achievement = legend.Achievement || legend.Role || "Legendary Member";
            const profileLink = legend.ProfileLink || "#";
            
            const cardHTML = `
                <div class="alumni-card">
                    <img src="${img}" alt="${legend.Name}" class="alumni-img" onerror="this.src='https://via.placeholder.com/150/0b1c3d/ffffff?text=UPG'">
                    <div class="alumni-info">
                        <h3>${legend.Name}</h3>
                        <p class="alumni-role">${Achievement}</p>
                        ${legend.ProfileLink ? `<a href="${profileLink}" target="_blank" class="btn-check" style="padding: 5px 15px; font-size: 0.8rem; margin-top: 10px; display: inline-block;">View Portrait <i class="fab fa-instagram"></i></a>` : ''}
                    </div>
                </div>
            `;
            track.insertAdjacentHTML('beforeend', cardHTML);
        });

        // Adjust animation speed based on number of items
        const itemCount = legends.length;
        const duration = Math.max(20, itemCount * 5); // 5 seconds per item, min 20s
        track.style.animationDuration = `${duration}s`;
    }

    // --- MEMBERSHIP VERIFICATION ---
    const checkBtn = document.getElementById('btn-check-status');
    const resultDiv = document.getElementById('check-result');

    checkBtn.addEventListener('click', async () => {
        const id = document.getElementById('member-id-input').value.trim().toUpperCase();
        if (!id) return;

        resultDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
        resultDiv.className = 'check-result loading';
        resultDiv.classList.remove('hidden');

        try {
            const resp = await fetch(MEMBERSHIP_SHEET_CSV);
            const text = await resp.text();
            const rows = parseCSV(text);
            
            // Find header row for membership
            let headIdx = rows.findIndex(r => r.join('|').toLowerCase().includes("student id"));
            if (headIdx === -1) throw new Error("Format error");
            
            const headers = rows[headIdx];
            const data = rows.slice(headIdx + 1).map(r => {
                const obj = {};
                headers.forEach((h, i) => obj[h.trim()] = r[i] || "");
                return obj;
            });

            const member = data.find(m => (m["Student ID"] || "").trim().toUpperCase() === id);

            if (member) {
                const [date] = (member.Timestamp || "").split(' ');
                const [d, m, y] = date.split('/').map(Number);
                const reg = new Date(y, m - 1, d);
                const limit = new Date(); limit.setFullYear(limit.getFullYear() - 1);

                if (reg >= limit) {
                    resultDiv.innerHTML = `<p><i class="fas fa-check-circle"></i> <strong>${member["Full Name"]}</strong></p><p style="font-size: 0.9rem; margin-top: 5px;">Status: <span style="color:#4cd137;">ACTIVE</span></p>`;
                    resultDiv.className = 'check-result success';
                } else {
                    resultDiv.innerHTML = `<p><i class="fas fa-exclamation-circle" style="color:#ff3b3b"></i> <strong>${member["Full Name"]}</strong></p><p style="color:#ff3b3b;">EXPIRED</p>`;
                    resultDiv.className = 'check-result error';
                }
            } else {
                resultDiv.innerHTML = 'Student ID not found.';
                resultDiv.className = 'check-result error';
            }
        } catch (err) {
            resultDiv.innerHTML = 'Database error.';
            resultDiv.className = 'check-result error';
        }
    });

    // Initial Load
    loadWebsiteData();

    // Scroll Animations
    const faders = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('appear'); observer.unobserve(e.target); } });
    }, { threshold: 0.1 });
    faders.forEach(f => observer.observe(f));
});

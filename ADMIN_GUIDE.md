# 📋 UPG MMU Cyberjaya Website Admin Guide

This guide is for future administrators to maintain and update the website content without needing to dive deep into the code.

## 1. Updating Data (Google Sheets)
The website fetches its data dynamically from Google Sheets. To change the content, you just need to edit the respective sheets.

### Active Sheets:
- **Leadership/Org Chart**: [Link to Sheet]
- **Hall of Fame (Legacy)**: [Link to Sheet]
- **Events & About**: [Link to Sheet]

### How to update:
1. Open the Google Sheet.
2. Make your changes (Add names, update achievements, etc.).
3. **Crucial**: Ensure the sheet is "Published to Web" as a **CSV**. 
4. If you create a NEW sheet, update the corresponding `const` link at the top of `script.js`.

---

## 2. Adding Photos (Optional)
The website is designed with a **premium minimalist aesthetic**. If you don't have photos yet, the system will show elegant color-coded placeholders which look very professional.

### If you choose to add photos:
1. **Naming**: Rename the photo file to the member's **Student ID** (e.g., `1211108321.jpg`).
2. **Upload**: Place the files into the `/images/` folder.
   - **GitHub**: Use the "Upload files" button in the `images` folder.

> [!TIP]
> **Recommended Approach**: Stick with the current placeholder design and just use **Profile Links** (Instagram) to let users see the faces of the members. It's much easier to maintain!

---

## 3. Creating Links (Interactive Org Chart)
To make a member node clickable (e.g., to their Instagram):
1. Find the member's row in the Leadership Google Sheet.
2. In the **ProfileLink** column, paste the URL (e.g., `https://instagram.com/user`).
3. Refresh the website, and their card will become a clickable link.

---

## 4. Hall of Fame (Ticker)
To add a new "Legend" to the scrolling ticker:
1. Open the **Hall of Fame** sheet.
2. Add a new row with:
   - `Name`
   - `Achievement`
   - `ImageURL` (Optional)
   - `ProfileLink` (Optional - creates a "View Portrait" button).

---

## 5. Technical Note
- **Main Logic**: Found in `script.js`.
- **Styling**: Found in `styles.css`.
- **Static Assets**: All images go into the `/images/` folder.

*Maintained by UPG Cyber Media Team.*

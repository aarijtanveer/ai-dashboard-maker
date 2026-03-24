import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export interface DashboardSuggestions {
  slicers: string[];
  cards: string[];
  charts: {
    simple: string[];
    complex: string[];
  };
}

export async function suggestDashboardComponents(idea: string, columns: string[], sampleData: any[]): Promise<DashboardSuggestions> {
  const prompt = `
    I am building a complex, professional dashboard titled "${idea}".
    The dataset has the EXACT following columns: ${columns.join(', ')}.
    Here is a sample of the data:
    ${JSON.stringify(sampleData.slice(0, 3))}
    
    CRITICAL INSTRUCTIONS:
    1. You MUST ONLY use the exact column names provided above.
    2. DO NOT invent, hallucinate, or assume the existence of any other columns or data.
    3. All suggested slicers MUST be exact matches to the provided column names.
    4. All suggested KPI cards and charts MUST be calculable strictly from the provided columns and data.
    5. Give suggestions grounded in the attached data file only.
    
    Provide suggestions for the user to choose from:
    1. A list of 10-15 column names from the provided list that would make good slicers/filters (Categorical, Date, or Discrete Numeric).
    2. A list of 25-30 RICH, ANALYTICAL KPI cards. 
       - Suggest: "Average [Column]", "Max [Column]", "Min [Column]", "Median [Column]", "Sum of [Column]", "Unique count of [Column]", "Ratio of [Column A] to [Column B]".
    3. A list of charts categorized into:
       - simple: 15-20 straightforward charts (e.g., "Bar Chart of Sales by Region", "Line Chart of Revenue over Time", "Pie Chart of Category Share", "Doughnut Chart of [A]", "Polar Area Chart of [A]").
       - complex: 20-25 advanced analytical charts (e.g., "Stacked Bar Chart of [A] by [B] and [C]", "Scatter Plot of [A] vs [B] with [C] as Bubble Size", "Radar Chart of [A] across [B]", "Mixed Chart (Bar + Line) of [A] and [B]", "Bubble Chart of [A], [B], and [C]").
    
    Return ONLY a JSON object with the keys "slicers", "cards", and "charts" (which is an object with "simple" and "complex" keys), where each value is an array of strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slicers: { type: Type.ARRAY, items: { type: Type.STRING } },
            cards: { type: Type.ARRAY, items: { type: Type.STRING } },
            charts: { 
              type: Type.OBJECT, 
              properties: {
                simple: { type: Type.ARRAY, items: { type: Type.STRING } },
                complex: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['simple', 'complex']
            },
          },
          required: ['slicers', 'cards', 'charts'],
        },
      },
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    return { slicers: [], cards: [], charts: { simple: [], complex: [] } };
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return {
      slicers: columns.slice(0, 3),
      cards: ['Total Revenue', 'Total Units Sold', 'Average Order Value'],
      charts: {
        simple: ['Bar Chart of Sales by Region', 'Line Chart of Revenue over Time', 'Pie Chart of Category Share'],
        complex: ['Stacked Bar Chart of Sales by Region and Category', 'Scatter Plot of Price vs Quantity'],
      }
    };
  }
}

export async function generateCustomHTMLDashboard(idea: string, selections: { variables: string[], slicers: string[], cards: string[], charts: string[] }, fullData: any[], customCharts: any[] = [], themeId: string = 'ios-latest'): Promise<string> {
  const dataSample = fullData.slice(0, 5);
  
  const themeInstructions: Record<string, string> = {
    'ios-latest': `
      Theme: Latest iOS (Liquid Glass)
      - Background: Vibrant, colorful mesh gradient (e.g., blurred circles of indigo, purple, pink).
      - Panels: Highly translucent glass (bg-white/30 dark:bg-black/40), heavy backdrop-blur-3xl, rounded-[3rem], subtle white/glass borders.
      - Controls: Pill-shaped toggles, smooth transitions.
      - Chart Colors: Vibrant, modern gradients.
      - Typography: system-ui, clean, rounded feel.
    `,
    'ios-4': `
      Theme: Classic iOS 4 (Skeuomorphic)
      - Background: Classic dark grey linen texture (use a CSS repeating-linear-gradient to simulate linen, do NOT use external images).
      - Panels: Glossy white or metallic frames, heavy drop shadows, rounded-lg, inset borders.
      - Controls: Glossy pill-shaped buttons with heavy top-to-bottom linear gradients, inset text shadows (1px 1px 0px rgba(255,255,255,0.8)).
      - Chart Colors: Glossy, solid primary colors with 3D bevel effects if possible.
      - Typography: Helvetica, Arial, sans-serif.
      - Extras: Add stitched leather headers or metallic brushed aluminum accents using CSS gradients.
    `,
    'htc-sense': `
      Theme: HTC Sense 4
      - Background: Dark metallic grey/black radial gradient.
      - Panels: Dark grey with subtle metallic gradients, rounded-md, neon green accents (#a3d300).
      - Controls: Sharp but slightly rounded buttons, metallic sheen.
      - KPI Cards: MUST mimic the classic HTC flip-clock aesthetic (dark gradient background, white text, subtle horizontal line through the middle).
      - Chart Colors: Neon green, cyan, dark grey, white.
      - Typography: Import 'Roboto' from Google Fonts, fallback to sans-serif. Clean and technical.
    `,
    'pixel': `
      Theme: Google Pixel (Material You)
      - Background: Soft pastel color (e.g., pale peach, mint, or soft lilac).
      - Panels: Slightly darker/lighter pastel shades matching the background, massive rounded corners (rounded-3xl), flat design, no borders, soft large shadows.
      - Controls: Large pill shapes with prominent active states, bouncy animations.
      - Chart Colors: Material You pastel palette (soft reds, blues, greens, yellows).
      - Typography: Import 'Outfit' from Google Fonts, fallback to system-ui. Large friendly headers.
    `,
    'one-ui': `
      Theme: Samsung One UI
      - Background: Pure black (for dark mode) or very light grey.
      - Panels: Pure white or dark grey (#1c1c1e), squircle shapes (rounded-3xl), subtle shadows.
      - Layout: Massive headers with content pushed down for reachability (leave top 20% mostly empty or for large titles).
      - Controls: Pill-shaped, bright primary blue accents (#007AFF).
      - Chart Colors: High contrast, vibrant colors suitable for AMOLED screens.
      - Typography: system-ui, highly legible, distinct font weights.
    `,
    'win-xp': `
      Theme: Windows XP (Luna)
      - Background: Rolling green hills and blue sky (simulate the Bliss wallpaper with CSS gradients: blue top, green bottom).
      - Panels: Beige/off-white (#ECE9D8) bodies.
      - Headers: Bright blue window title bars (linear gradient from dark blue to light blue), rounded-t-lg. Include a red 'X' close button decoration.
      - Controls: Glossy green (Start button style) or red buttons. Classic 3D inset borders.
      - Chart Colors: Classic Excel 2003 colors (solid blue, red, green, purple).
      - Typography: Tahoma, Trebuchet MS, sans-serif.
    `,
    'win-7': `
      Theme: Windows 7 (Aero Glass)
      - Background: Windows 7 style abstract blue glow (radial gradients of deep blue and cyan).
      - Panels: Highly transparent glass with heavy white glowing borders, diagonal shine gradients (linear-gradient 45deg rgba(255,255,255,0.4) 0%, transparent 50%), heavy drop shadows.
      - Controls: Glossy, rounded buttons with glowing hover effects.
      - Chart Colors: Glossy Aero colors, 3D looking (Aero Blue #85BEE5, Glassy White, Deep Blue).
      - Typography: 'Segoe UI', system-ui, sans-serif.
    `,
    'win-11': `
      Theme: Windows 11 (Fluent Mica)
      - Background: Windows 11 bloom style (abstract blue/purple swirls).
      - Panels: Mica material (semi-transparent tinted frosted glass, bg-white/70 dark:bg-[#202020]/80 backdrop-blur-2xl), rounded-xl, very subtle 1px border (border-white/20).
      - Controls: Soft rounded corners, subtle hover animations, centered layouts.
      - Chart Colors: Soft fluent colors (pastel blues, purples, teals).
      - Typography: 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif.
    `,
    'macos': `
      Theme: macOS (Aqua/Sequoia)
      - Background: macOS abstract wallpaper (vibrant gradients of orange, magenta, purple).
      - Panels: Frosted glass (bg-white/50 dark:bg-black/50 backdrop-blur-2xl), rounded-xl, subtle drop shadow, thin border. MUST have overflow: hidden and proper padding to prevent overlapping.
      - Window Controls: MUST include macOS traffic light controls (red, yellow, green circles) in the top left of the main panels.
      - Controls: Clean, minimal, subtle blue accents.
      - Chart Colors: Strict Apple system colors (Blue #007AFF, Green #34C759, Indigo #5856D6, Orange #FF9500, Pink #FF2D55, Purple #AF52DE, Red #FF3B30, Teal #5AC8FA, Yellow #FFCC00).
      - Typography: -apple-system, BlinkMacSystemFont, 'San Francisco', system-ui, sans-serif.
    `,
    'ubuntu': `
      Theme: Ubuntu Linux (Yaru)
      - Background: Dark aubergine/purple to dark grey gradient.
      - Panels: Dark grey headers (#3D3D3D) with light grey or white bodies, rounded-lg.
      - Controls: Ubuntu orange (#E95420) accents, flat design.
      - Window Controls: Orange, grey, grey circles on the top right or left.
      - Chart Colors: Ubuntu palette (orange, aubergine, dark grey, bright green).
      - Typography: Import 'Ubuntu' from Google Fonts, fallback to system-ui.
      - Dropdowns/Selects: Ensure dropdown menus (like the color palette selector) have a dark text color (e.g., #333) if the background is white, or a dark background with white text, so they are readable.
    `
  };

  const selectedThemeInstruction = themeInstructions[themeId] || themeInstructions['ios-latest'];

  const colorPalettes = {
    'Default/Muted': ['#708090', '#778899', '#B0C4DE', '#A9A9A9', '#808080', '#696969', '#9370DB', '#8FBC8F', '#BC8F8F', '#CD853F'],
    'Vibrant/Neon': ['#FF00FF', '#00FFFF', '#00FF00', '#FFFF00', '#FF0000', '#0000FF', '#FF8800', '#FF0088', '#88FF00', '#0088FF'],
    'Pastel/Soft': ['#FFB3BA', '#FFDFBA', '#FFFFBA', '#BAFFC9', '#BAE1FF', '#E6B3FF', '#FFB3E6', '#B3FFF0', '#FFE6B3', '#E6FFB3'],
    'Ocean/Cool': ['#003f5c', '#2f4b7c', '#665191', '#a05195', '#d45087', '#f95d6a', '#ff7c43', '#ffa600', '#20b2aa', '#008080'],
    'Sunset/Warm': ['#f94144', '#f3722c', '#f8961e', '#f9844a', '#f9c74f', '#90be6d', '#43aa8b', '#4d908e', '#577590', '#277da1'],
    'Monochrome Blue': ['#03045e', '#023e8a', '#0077b6', '#0096c7', '#00b4d8', '#48cae4', '#90e0ef', '#ade8f4', '#caf0f8', '#e0fbfc'],
    'Earthy/Nature': ['#606c38', '#283618', '#fefae0', '#dda15e', '#bc6c25', '#8b5a2b', '#a0522d', '#cd853f', '#d2b48c', '#f4a460'],
    'Cyberpunk/Dark': ['#711c91', '#ea00d9', '#0abdc6', '#133e7c', '#091833', '#f5d300', '#ff007f', '#00ff9f', '#00b8ff', '#001eff'],
    'Autumn/Vintage': ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51', '#d62828', '#85182a', '#a22c29', '#b23a48', '#fcb9b2'],
    'Material Design': ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50']
  };

  const prompt = `
    You are an expert frontend developer and data analyst.
    Create a FULLY FUNCTIONAL, standalone HTML file containing a dashboard titled "${idea}".
    
    The user has specifically selected the following components to include:
    Data Variables to Focus On: ${selections.variables.join(', ')}
    Slicers/Filters: ${selections.slicers.join(', ')}
    KPI Cards: ${selections.cards.join(', ')}
    Charts: ${selections.charts.join(', ')}
    ${customCharts && customCharts.length > 0 ? `Custom Charts Defined by User: ${JSON.stringify(customCharts)}` : ''}
    
    CRITICAL INSTRUCTIONS FOR FUNCTIONALITY:
    1. Assume a global JavaScript variable named \`window.dashboardData\` exists and contains the full dataset. 
       DO NOT embed the data yourself. I will inject it later.
       Here is a small sample of what the data looks like so you understand its structure:
       ${JSON.stringify(dataSample)}
       
       CRITICAL DATA INTEGRITY RULE: ONLY use the data provided in the \`window.dashboardData\` variable. 
       Make sure all the data imported to create the dashboard is correct and only use the data in the uploaded file. 
       DO NOT add data. DO NOT assume. DO NOT hallucinate. Give suggestions and build the dashboard grounded in the attached data file only.
    
    2. Use Tailwind CSS (via CDN: <script src="https://cdn.tailwindcss.com"></script>) for layout.
    3. CRITICAL AESTHETIC & THEMING: You MUST strictly follow this theme instruction:
       ${selectedThemeInstruction}
       
       THEME IMPLEMENTATION DETAILS: You must write custom CSS in the <style> tag to fully realize this theme. Do not just rely on basic Tailwind classes if they aren't enough. Add custom classes for the specific theme elements (e.g., .win-xp-titlebar, .macos-traffic-lights, .skeuomorphic-button).
       - KPI CARD VALUES: The main numeric value in each KPI card MUST be styled according to the theme to make it immediately readable against the panel background.
       - CRITICAL CONTRAST & ACCESSIBILITY: Ensure all colors, text, and UI elements have high contrast and are easily readable against their backgrounds. Fix any contrast errors. Ensure the theme is applied consistently.
    4. Use Chart.js (via CDN: <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>) AND the datalabels plugin.
       - CRITICAL: Register the plugin: \`Chart.register(ChartDataLabels);\`.
       - CHART DATA LABELS TOGGLE: Include a global toggle (e.g., in the header) to "Show Data Labels". 
       - When enabled, charts MUST show prominent data labels using the datalabels plugin. 
       - When disabled, labels MUST be hidden (\`display: false\`).
       - DYNAMIC LEGIBILITY: Data labels MUST be robust. Use a contrasting background box for labels: \`backgroundColor: 'rgba(255, 255, 255, 0.8)', color: '#000', borderRadius: 4, padding: 4, font: { weight: 'bold', size: 11 }\`.
       - DATA LABELS NaN FIX: Before displaying data labels, ensure the value is a valid number. If it's NaN, display 0 or hide the label. Use \`formatter: (value) => isNaN(value) ? '' : value\` in the datalabels config.
       - DISTINCT COLORS: For Pie, Doughnut, and Bar charts with multiple categories, ensure EACH slice or bar has a unique color.
       - LEGIBILITY: 
         - Gridlines: \`color: 'rgba(0, 0, 0, 0.05)'\`.
         - Ticks: \`color: '#1D1D1F'\`.
         - Line Charts: Use a thick border (\`borderWidth: 5\`).
       - PREVENT OVERLAPPING: Use \`ticks: { autoSkip: true, maxRotation: 0 }\`.
       - GHOST CHARTS FIX: Ensure all charts have valid data before rendering. Do not render empty charts. Check if \`dataset.data\` has valid numeric values. Ensure canvas elements have a minimum height (e.g., \`min-height: 300px\`).
    5. Implement Slicers as elegant dropdowns.
       - Ensure they are interdependent and update the UI immediately.
       - STYLING: Slicer dropdowns and buttons MUST be pill-shaped (border-radius: 9999px) with liquid glass aesthetics.
    6. DRAG, DROP & RESIZE: You MUST include GridStack.js to make the dashboard charts draggable and resizable.
       - Include via CDN: \`<link href="https://cdn.jsdelivr.net/npm/gridstack@8.2.1/dist/gridstack.min.css" rel="stylesheet"/>\` and \`<script src="https://cdn.jsdelivr.net/npm/gridstack@8.2.1/dist/gridstack-all.js"></script>\`.
       - Wrap each chart AND KPI card container in a \`grid-stack-item\` div with a \`grid-stack-item-content\` inner div.
       - Initialize it in your script: \`var grid = GridStack.init({ cellHeight: 'auto', minRow: 1, margin: 10 });\`.
       - Ensure chart canvases resize correctly when the grid item is resized (set \`maintainAspectRatio: false\` in Chart.js options).
       - CRITICAL BANNER: Add a highly visible banner or message at the top of the dashboard explicitly letting the user know that they can resize, move, and delete the charts and cards.
       - CRITICAL HANDLES & DELETE: The resize and moving handles/buttons MUST be clearly marked, visible, and identifiable for the user. Also, add a "Delete" button (e.g., an 'X' icon) to the top right of EVERY grid item that calls \`grid.removeWidget(element)\` when clicked. Add this custom CSS to make the GridStack handles very obvious and style the delete button:
         \`\`\`css
         .grid-stack-item-content { position: relative; }
         .grid-stack-item .ui-resizable-se { 
           background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%23666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>') !important; 
           background-size: 16px !important; 
           background-repeat: no-repeat !important; 
           background-position: center !important; 
           width: 24px !important; 
           height: 24px !important; 
           bottom: 4px !important; 
           right: 4px !important; 
           opacity: 0.8 !important; 
           cursor: se-resize !important;
           background-color: rgba(255, 255, 255, 0.5) !important;
           border-radius: 4px !important;
         }
         .grid-stack-item-content::before {
           content: '⋮⋮';
           position: absolute;
           top: 8px;
           left: 50%;
           transform: translateX(-50%);
           color: #888;
           font-size: 16px;
           line-height: 1;
           cursor: grab;
           opacity: 0.5;
           z-index: 10;
           background: rgba(255, 255, 255, 0.5);
           padding: 2px 8px;
           border-radius: 10px;
         }
         .grid-stack-item-content:hover::before { opacity: 1; }
         .delete-widget-btn {
           position: absolute;
           top: 8px;
           right: 8px;
           background: rgba(255, 0, 0, 0.1);
           color: red;
           border: none;
           border-radius: 50%;
           width: 24px;
           height: 24px;
           font-size: 14px;
           line-height: 1;
           cursor: pointer;
           z-index: 20;
           display: none;
           align-items: center;
           justify-content: center;
         }
         .grid-stack-item-content:hover .delete-widget-btn { display: flex; }
         .delete-widget-btn:hover { background: rgba(255, 0, 0, 0.2); }
         \`\`\`
    7. CRITICAL CHART INTERACTIVITY & CROSS-FILTERING:
       - HOVER EFFECTS: Configure Chart.js tooltips to be theme-aware. Ensure high contrast and readability.
       - CROSS-FILTERING ON CLICK: Add an \`onClick\` event handler to EVERY chart.
       - When a user clicks a data point (e.g., a bar, a pie slice), extract the label associated with that point.
       - Use this value to apply a global filter to \`window.dashboardData\`.
       - Call \`updateDashboard()\` to re-render all OTHER charts and KPI cards based on this new filter.
       - Add a visual indicator (e.g., a "Clear Filter: [Value]" button) when a cross-filter is active, allowing the user to reset the dashboard.
       - HIGHLIGHTING: When a point is clicked, visually highlight it by reducing the opacity of all other points/bars in that chart.
    8. CRITICAL CHART TOGGLES & NARRATIVE STORYTELLING: 
       - For EVERY chart, include a toggle with AT LEAST 5 options: Bar, Line, Pie, Doughnut, and Polar Area.
       - TOGGLE FUNCTIONALITY (GHOST PLOT FIX): Ensure the toggles actually work! When a toggle is clicked, you MUST completely DESTROY the existing chart instance (\`chartInstance.destroy()\`) and recreate it with the new type. DO NOT just update \`chartInstance.config.type\`. This is CRITICAL to prevent "ghost plots" where axes from a bar chart remain visible when switching to a pie chart.
       - CRITICAL: When recreating the chart for Pie/Doughnut/PolarArea, ensure the dataset \`backgroundColor\` and \`borderColor\` are updated to an array of colors if they aren't already.
       - ISOLATION: Each chart's toggle MUST only affect its own container. Use unique IDs for each chart and its controls.
       - PILL SHAPED TOGGLES: Chart type toggles MUST be pill-shaped button groups (rounded-full) with liquid glass styling.
       - LIQUID GLASS TOGGLE EFFECT: The active button in a toggle group should have a vibrant gradient background (e.g., from indigo-500 to blue-500), while inactive ones should be semi-transparent glass.
       - MUTED TOGGLE COLORS: For the inactive states of toggles, use very muted, subtle glass colors to maintain the professional look.
       - CRITICAL TOGGLE VISIBILITY: Ensure the toggles are clearly visible, have high contrast, and the active state is easily distinguishable from the inactive state. Fix any errors where toggles might not work or might be hidden.
       - RELIABLE INITIALIZATION: You MUST check if a chart instance exists on the canvas element before creating a new one. Store instances in a global \`window.chartInstances = {}\` object.
       - NARRATIVE STORYTELLING: The insight panel MUST tell a story. 
         - Write JavaScript to calculate these narrative insights dynamically based on the filtered data (Max, Min, Avg, Total).
    9. Write a JavaScript \`updateDashboard()\` function that:
       - Reads the current selected values from all slicers AND any active cross-filters from chart clicks.
       - Filters the \`window.dashboardData\` based on these selections.
       - Updates the options for the slicers (interdependent logic) while preserving the current selection if it's still valid.
       - CALCULATE ANALYTICAL KPI CARDS: For each card, write specific logic to calculate the value from the FILTERED data.
         - CRITICAL: Ensure all numeric values are parsed correctly (\`parseFloat\`) to avoid "NaN" errors.
         - Handle: Sum, Average, Median, Max, Min, Unique Counts, and Ratios/Percentages (e.g., "Total Profit / Total Revenue").
         - Format numbers beautifully (e.g., use \`Intl.NumberFormat\` for currency or percentages).
         - If data is empty after filtering, show "N/A" or "0".
       - Prepares the data for the Charts based on the FILTERED data and updates the Chart.js instances.
         - COMPLEX AGGREGATIONS: For charts like "Stacked Bar", "Heatmap", or "Pareto", write the necessary JS logic to group and aggregate the data correctly before passing it to Chart.js.
          - CHRONOLOGICAL SORTING: If grouping by a time-based string like "Month", "Month Name", "MonthName", or "Day", you MUST sort the aggregated data chronologically, NOT alphabetically. Use a predefined array for sorting (e.g., \`const monthOrder = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];\` or short names \`['Jan', 'Feb', ...]\`).
         - CRITICAL: Ensure chart data values are valid numbers. If a value is missing or invalid, default to 0.
       - RE-CALCULATE NARRATIVE INSIGHTS: Update the storytelling panel with the new filtered metrics.
    10. CRITICAL COLOR PALETTE SELECTOR:
       - You MUST include a "Chart Color Palette" selector (e.g., a dropdown or a row of color swatches) in the dashboard header or controls area.
       - Use these exact 10 palettes:
         ${JSON.stringify(colorPalettes, null, 2)}
       - Write a JavaScript function \`changePalette(paletteName)\` that updates the \`backgroundColor\` and \`borderColor\` of ALL Chart.js instances in \`window.chartInstances\` and calls \`chart.update()\`.
       - CRITICAL CARD COLOR SYNC: The \`changePalette\` function MUST also update the colors of the KPI Cards. Apply the first color of the selected palette (\`colors[0]\`) to the KPI cards (e.g., update their border color, icon color, or subtle background tint) by selecting them via a class like \`.kpi-card\` and updating their inline styles or CSS variables.
       - CRITICAL: When updating \`backgroundColor\`, you MUST convert the hex color to an rgba string using the global \`window.chartOpacity\` variable. 
       - USE THIS EXACT UTILITY FUNCTION to convert hex to rgba:
         \`\`\`javascript
         function hexToRgba(hex, opacity) {
             let c;
             if(/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)){
                 c= hex.substring(1).split('');
                 if(c.length== 3){
                     c= [c[0], c[0], c[1], c[1], c[2], c[2]];
                 }
                 c= '0x'+c.join('');
                 return 'rgba('+[(c>>16)&255, (c>>8)&255, c&255].join(',')+','+opacity+')';
             }
             return hex;
         }
         \`\`\`
       - Handle both array and string values for \`backgroundColor\`/\`borderColor\` depending on the chart type (e.g., Pie charts use arrays of colors, Line charts use a single color string).
       - Ensure the default palette is applied on initial load.
       - IMPORTANT: Make sure the palette selector is styled according to the selected theme.
    11. Ensure the dashboard initializes correctly on page load by calling \`updateDashboard()\` once. Wait for DOMContentLoaded.
    12. CRITICAL ERROR STATES: If a chart fails to render due to invalid data or an error in aggregation, you MUST catch the error and display a visually appealing, theme-consistent error message inside the chart's container instead of leaving it blank or crashing. The error message should clearly state that the data is invalid or could not be loaded for this specific chart.
    13. DO NOT hallucinate data. ONLY use the data provided in the \`window.dashboardData\` variable. If a chart requires complex analysis or aggregation (e.g., scatter plots, stacked bars), write the JS to perform that aggregation accurately. Give suggestions and build the dashboard grounded in the attached data file only.
    
    Return ONLY the raw HTML code, starting with <!DOCTYPE html>. Do not include markdown formatting like \`\`\`html.
  `;

  const generateWithRetry = async (promptText: string, retries = 4, delay = 10000): Promise<string> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: promptText,
      });
      return response.text || '';
    } catch (error: any) {
      const errorString = error instanceof Error ? error.message : JSON.stringify(error);
      if (error?.status === 429 || errorString.includes('429') || errorString.includes('RESOURCE_EXHAUSTED')) {
        if (retries > 0) {
          console.warn(`Rate limit hit. Retrying in ${delay / 1000} seconds...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          return generateWithRetry(promptText, retries - 1, delay * 2);
        }
      }
      throw error;
    }
  };

  try {
    let html = await generateWithRetry(prompt);
    // Remove markdown code blocks if present
    html = html.replace(/^\s*\`\`\`html/i, '').replace(/\`\`\`\s*$/i, '');
    
    // Inject the data into the HTML
    const dataScript = `\n<script>\n  window.dashboardData = ${JSON.stringify(fullData)};\n</script>\n`;
    
    // Insert the script right before the closing </head> tag, or if not found, right after <body>
    if (html.includes('</head>')) {
      html = html.replace('</head>', `${dataScript}</head>`);
    } else if (html.includes('<body>')) {
      html = html.replace('<body>', `<body>${dataScript}`);
    } else {
      // Fallback: just prepend it
      html = dataScript + html;
    }
    
    return html;
  } catch (error: any) {
    console.error('Error generating HTML dashboard:', error);
    const errorString = error instanceof Error ? error.message : JSON.stringify(error);
    if (errorString.includes('429') || errorString.includes('RESOURCE_EXHAUSTED')) {
      return `<html><body style="background-color: #1e293b; color: #f8fafc; font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0;">
        <div style="text-align: center; padding: 40px; background: #0f172a; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); max-width: 600px;">
          <h1 style="color: #ef4444; margin-bottom: 16px; font-size: 2rem;">API Quota Exceeded</h1>
          <p style="font-size: 1.125rem; color: #cbd5e1; line-height: 1.5;">The application has exceeded its Gemini API quota or rate limits.</p>
          <p style="font-size: 1rem; color: #94a3b8; margin-top: 16px;">Please wait a minute and try again. If this issue persists, the daily API quota may have been reached.</p>
        </div>
      </body></html>`;
    }
    return '<html><body><h1>Error generating dashboard</h1></body></html>';
  }
}

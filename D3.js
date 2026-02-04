(async function () {

  const csvPath = "USBOLS_clean.csv";

  const margin = { top: 60, right: 40, bottom: 60, left: 80 };
  const width = 850; 
  const height = 630;  

  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const textColor = "#111827"; 
  const axisColor = "#111827"; 
  const lineColor = "#111827";  
  const gridColor = "#e5e7eb"; 

  const parseDate = d3.timeParse("%Y-%m-%d");

  const raw = await d3.csv(csvPath);
  const data = raw.map(d => ({
    Date: parseDate(d.Date),
    Overall: +d.Overall,
    Grads25: +d["Grads25+"],
    HS25: +d["HS25+"],
    Overall20: +d["Overall20+"]
  }));

  const targetDate = new Date(2025, 6, 1); 
  const row = data.find(
    d => d.Date && d.Date.getTime() === targetDate.getTime()
  );
  if (!row) {
    console.error("No row found for 2025-07-01. Check CSV dates/format.");
    return;
  }

  const labelMap = {
    "Grads25+": "College Graduates, 25 or older",
    "HS25+": "High School Only, 25 or older",
    "Overall20+": "Overall, 20 or older"
  };

  const values = [
    { group: "Grads25+", label: labelMap["Grads25+"], rate: row.Grads25 },
    { group: "HS25+",   label: labelMap["HS25+"],   rate: row.HS25 },
    { group: "Overall20+", label: labelMap["Overall20+"], rate: row.Overall20 }
  ];
  const overallRate = row.Overall;
  const legendLabel = "Overall Unemployment Rate";

  values.sort((a, b) => d3.descending(a.rate, b.rate));

  d3.select("#vis2").selectAll("*").remove();

  const svg = d3
    .select("#vis2")
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("width", width)
    .attr("height", height);


  svg
    .append("rect")
    .attr("x", 0)
    .attr("y", 0)
    .attr("width", width)
    .attr("height", height)
    .attr("fill", "#ffffff");

  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);



  const x = d3
    .scaleBand()
    .domain(values.map(d => d.label))
    .range([0, innerW])
    .padding(0.2);

  const yDomainMax = Math.max(
    d3.max(values, d => d.rate) || 0,
    overallRate || 0
  );

  const y = d3
    .scaleLinear()
    .domain([0, Math.ceil(yDomainMax)])
    .nice()
    .range([innerH, 0]);


  const yGrid = g
    .append("g")
    .attr("class", "grid")
    .call(
      d3.axisLeft(y)
        .tickSize(-innerW)   
        .tickFormat("")      
    );

  yGrid
    .selectAll("line")
    .attr("stroke", gridColor)
    .attr("stroke-width", 1)
    .attr("stroke-opacity", 1);

  yGrid
    .selectAll("path")      
    .remove();


  const xAxis = g
    .append("g")
    .attr("transform", `translate(0,${innerH})`)
    .call(d3.axisBottom(x));

  xAxis
    .selectAll("text")
    .style("font-size", "15px")
    .style("fill", textColor)
    .attr("text-anchor", "middle");

  xAxis
    .selectAll("path, line")
    .attr("stroke", axisColor);

  const yAxis = g
    .append("g")
    .call(d3.axisLeft(y));

  yAxis
    .selectAll("text")
    .style("font-size", "12px")
    .style("fill", textColor);

  yAxis
    .selectAll("path, line")
    .attr("stroke", axisColor);



  svg
    .append("text")
    .attr("transform", "rotate(-90)")
    .attr("x", -(margin.top + innerH / 2))
    .attr("y", margin.left - 55)
    .attr("text-anchor", "middle")
    .style("font-size", "16px")
    .style("font-weight", "700")      
    .style("fill", textColor)
    .text("Unemployment Rate (%)");



  g.selectAll("rect.bar")
    .data(values)
    .join("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.label))
    .attr("y", d => y(d.rate))
    .attr("width", x.bandwidth())
    .attr("height", d => innerH - y(d.rate))
    .attr("fill", "orange");



  g.append("line")
    .attr("x1", 0)
    .attr("x2", innerW)
    .attr("y1", y(overallRate))
    .attr("y2", y(overallRate))
    .attr("stroke", lineColor)
    .attr("stroke-width", 2)
    .attr("stroke-dasharray", "10,5");



  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "20px")    
    .style("font-weight", "700")
    .style("fill", textColor)
    .text("Cross-Sectional US Unemployment Rates by Group - July 2025");



  const legendGroupWidth = 220;
  const legend = svg
    .append("g")
    .attr(
      "transform",
      `translate(${width / 2 - legendGroupWidth / 2}, ${margin.top - 15})`
    );

  legend
    .append("line")
    .attr("x1", 0)
    .attr("x2", 40)
    .attr("y1", 10)
    .attr("y2", 10)
    .attr("stroke", lineColor)
    .attr("stroke-width", 2)
    .attr("stroke-dasharray", "10,5");

  legend
    .append("text")
    .attr("x", 50)
    .attr("y", 14)
    .style("font-size", "14px")
    .style("fill", textColor)
    .text(legendLabel);
})();

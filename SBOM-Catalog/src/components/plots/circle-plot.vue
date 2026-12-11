<script setup>

import {onMounted, watch} from "vue";
import * as d3 from 'd3';
// Side-effect import: adds selection.transition(). d3 is marked side-effect free, so bundlers
// may otherwise drop this patch and zooming fails with "transition is not a function".
import 'd3-transition';
import { useMainStore } from "../../stores/mainStore";
import { resolveLogoUrl } from "../../global/logos";

const store = useMainStore();

onMounted(() => {
    generateTreeObject()
})

// The store replaces the tree on every change, so a plain (non-deep) watch sees every update.
watch(() => store.filteredTreeData, () => {
  generateTreeObject()
})

function generateTreeObject() {
  // Specify the chart's dimensions.
  const rect = document.getElementById('workbench').getBoundingClientRect()
  const width = rect.width;
  const height = rect.height;
  // A plain object from the store; d3.hierarchy only reads it, so it doesn't need to be copied.
  const data = store.filteredTreeData
  if (!data) return

  // Make sure the plot is empty.
  d3.select("#plot").selectAll("*").remove();

  // Create the color scale.
  const color = d3.scaleLinear()
      .domain([0, 5])
      .range(["rgba(16,185,129,0.04)", "rgba(16,185,129,0.27)"])
      .interpolate(d3.interpolateHcl);

  // Compute the layout.
  const pack = data => d3.pack()
      .size([width, height])
      .padding(3)
      (d3.hierarchy(data)
          .sum(d => d.value)
          .sort((a, b) => b.value - a.value));

  const root = pack(data);

  // Nothing to draw (e.g. all filters disabled); an empty pack has radius 0 and would break the zoom maths.
  if (!root.children) return;

  // Create the SVG container.
  const svg = d3.select("#plot")
      .attr("viewBox", `-${width / 2} -${height / 2} ${width} ${height}`)
      .attr("width", width)
      .attr("height", height)
      .attr("style", `max-width: 100%; height: auto; display: block; margin: 0 -14px; background: transparent; cursor: pointer;`);

  // One logo pattern per distinct leaf name, created once. In Normalize mode the same tool is a
  // leaf in many branches, and all of those circles share its pattern. The pattern is sized
  // relative to the circle it fills (objectBoundingBox), so it scales with zooming and never has
  // to be recreated. Ids are index based because names may contain spaces or symbols (e.g. "C++")
  // that are not valid in url(#...) references.
  const leafNames = [...new Set(root.leaves().filter(d => d !== root).map(d => d.data.name))];
  const patternId = new Map(leafNames.map((name, i) => [name, `logo-pattern-${i}`]));

  const patterns = svg.append("defs")
      .selectAll("pattern")
      .data(leafNames)
      .join("pattern")
      .attr("id", name => patternId.get(name))
      .attr("patternContentUnits", "objectBoundingBox")
      .attr("width", 1)
      .attr("height", 1);

  patterns.append("circle")
      .attr("cx", 0.5)
      .attr("cy", 0.5)
      .attr("r", 0.5)
      .attr("fill", "white");

  patterns.append("image")
      .attr("width", 1)
      .attr("height", 1)
      .each(function (name) {
        const image = d3.select(this);
        resolveLogoUrl(name).then(url => image.attr("href", url));
      });

  // Append the nodes.
  const node = svg.append("g")
    .selectAll("circle")
    .data(root.descendants().slice(1))
    .join("circle")
    .attr("fill", d => d.children ? color(d.depth) : `url(#${patternId.get(d.data.name)})`)
    // .attr("pointer-events", d => {selected.value = d.data.name})
    .on("mouseover", function() { d3.select(this).attr("stroke", "#000"); })
    .on("mouseout", function() { d3.select(this).attr("stroke", null); })
    .on("click", (event, d) => {
      store.activeSelection = d.data.name // set the selected ref to the name of the clicked element
      if (focus !== d && d.children) {
        zoom(event, d);
      }
      event.stopPropagation();
    })

  // Append the text labels.
  const label = svg.append("g")
      .style("font", "30px sans-serif")
      .style("font-weight", "bold")
      .attr("stroke-width", 5)
      .attr("paint-order", "stroke")
      .attr("stroke", "rgb(241,241,241)")
      .attr("fill", "currentColor")
      .attr("pointer-events", "none")
      .attr("text-anchor", "middle")
      .selectAll("text")
      .data(root.descendants())
      .join("text")
      .style("fill-opacity", d => d.parent === root ? 1 : 0)
      .style("display", d => d.parent === root ? "inline" : "none")
      .text(d => d.data.name)
      // Longer labels get a smaller font so they fit better.
      .style("font-size", d => Math.max(12, 30 - d.data.name.length) + "px");


  // Create the zoom behavior and zoom immediately in to the initial focus node.
  svg.on("click", (event) => zoom(event, root));
  let focus = root;
  let view;

  // Initial zoom to show the entire visualization
  zoomTo([root.x, root.y, root.r * 2.7]);

  function zoomTo(v) {
    const k = width / v[2];
    view = v;

    label.attr("transform", d => `translate(${(d.x - v[0]) * k},${(d.y - v[1]) * k})`);
    node.attr("transform", d => `translate(${(d.x - v[0]) * k},${(d.y - v[1]) * k})`);
    node.attr("r", d => d.r * k);
  }

  function zoom(event, d) {
    focus = d;

    const transition = svg.transition()
        .duration(event.altKey ? 7500 : 750)
        .tween("zoom", () => {
          const i = d3.interpolateZoom(view, [focus.x, focus.y, focus.r * 3]);
          return t => zoomTo(i(t));
        });

    label
        .filter(function(d) { return d.parent === focus || this.style.display === "inline"; })
        .transition(transition)
        .style("fill-opacity", d => d.parent === focus ? 1 : 0)
        .on("start", function(d) { if (d.parent === focus) this.style.display = "inline"; })
        .on("end", function(d) { if (d.parent !== focus) this.style.display = "none"; });
  }

  return svg.node();
}

</script>

<template>
  <div class="flex w-full h-full justify-content-center">
    <svg id="plot"/>
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 10;
}
</style>

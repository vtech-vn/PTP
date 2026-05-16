export const calculateIntersections = (employees) => {
  const intersections = [];
  
  // Need at least 2 to have intersections
  if (employees.length < 2) return intersections;

  // We have 5 columns -> 4 segments (0->1, 1->2, 2->3, 3->4)
  for (let s = 0; s < 4; s++) {
    // Compare each pair of employees in this segment
    for (let i = 0; i < employees.length; i++) {
        for (let j = i + 1; j < employees.length; j++) {
            const empA = employees[i];
            const empB = employees[j];
            
            const y1a = empA.values[s];
            const y2a = empA.values[s+1];
            
            const y1b = empB.values[s];
            const y2b = empB.values[s+1];
            
            // Check if they cross
            // Diff at start and diff at end
            const diff1 = y1a - y1b;
            const diff2 = y2a - y2b;
            
            // Interaction logic:
            // if diff1 == 0 && diff2 == 0, they overlap exact. We can skip or add 2 points.
            // If they cross, diff1 * diff2 <= 0
            if (diff1 * diff2 <= 0) {
                // If they just touch at points
                if (diff1 === 0 && diff2 === 0) {
                    intersections.push({ segment: s, xPart: 0, y: y1a, employees: [empA, empB] });
                    intersections.push({ segment: s, xPart: 1, y: y2a, employees: [empA, empB] });
                } else if (diff1 === 0) {
                    intersections.push({ segment: s, xPart: 0, y: y1a, employees: [empA, empB] });
                } else if (diff2 === 0) {
                    intersections.push({ segment: s, xPart: 1, y: y2a, employees: [empA, empB] });
                } else {
                    // True cross somewhere in middle
                    // xPart goes from 0 to 1 between columns s and s+1
                    // Diff starts at diff1, ends at diff2
                    // We want to find xPart where diff = 0
                    // diff(xPart) = diff1 + (diff2 - diff1) * xPart = 0
                    const xPart = diff1 / (diff1 - diff2);
                    const y = y1a + (y2a - y1a) * xPart;
                    
                    intersections.push({ segment: s, xPart, y, employees: [empA, empB] });
                }
            }
        }
    }
  }

  // Deduplicate points (if touching exactly at column, might register on seg s and s+1)
  const uniquePts = [];
  const ptKey = p => `${p.segment}-${p.xPart.toFixed(2)}-${p.employees[0].id}-${p.employees[1].id}`;
  const seen = new Set();
  
  for (let pt of intersections) {
    // If xPart == 1 on segment s, it's equivalent to xPart == 0 on segment s+1
    let normSeg = pt.segment;
    let normX = pt.xPart;
    if (normX === 1) {
        normSeg += 1;
        normX = 0;
    }
    const key = `${normSeg}-${normX.toFixed(2)}-${Math.min(pt.employees[0].id, pt.employees[1].id)}-${Math.max(pt.employees[0].id, pt.employees[1].id)}`;
    
    if (!seen.has(key)) {
        seen.add(key);
        uniquePts.push(pt);
    }
  }

  return uniquePts;
};

// SVG coordinate mapping for 15 discrete levels (5 boxes * 3 levels each)
export const getX = (colIndex) => (colIndex * 20) + 10;
export const getY = (index) => {
    // index is from 0 to 14
    // 0-2 -> Box 0 (bottom), 12-14 -> Box 4 (top)
    const boxIndex = Math.floor(index / 3);
    const subLevel = index % 3; // 0=Low, 1=Med, 2=High
    // Each box is 20 units high. 
    // We want to place dots at 5, 10, 15 units into the box from bottom.
    return 100 - (boxIndex * 20 + (subLevel + 1) * 5);
};

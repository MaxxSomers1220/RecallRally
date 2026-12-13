// Each painting uses its own paths, in percentages of the full image. The
// first point is the plaza centre. The last point is the threshold of a room.
// Facades trace each building from roof to steps so paths between remain walkable.
function academyPlan(field, portrait) {
  if (field && portrait) return {
    image: ACADEMY_PAINT.workshopPortrait,
    centre: [50,48],
    radius: [28,8],
    paths: [
      [[37,40],[34,37],[31,34]],
      [[62,40],[68,37],[71,34]],
      [[40,56],[36,63],[34,69],[30,73]],
      [[58,56],[62,62],[69,69],[73,73]]
    ],
    labels: [[26,36],[74,36],[25,75],[75,75]],
    facades: [
      '2,19 23,14 40,19 40,34 5,35',
      '61,19 76,14 94,16 99,30 94,35 61,34',
      '1,55 16,51 30,54 38,63 35,74 2,75',
      '62,60 77,53 99,55 99,73 67,74'
    ],
    lights: [[26,32],[35,31],[66,31],[75,32],[30,39],[70,39],[19,50],[82,51],[37,56],[62,56],[26,71],[70,70]],
    falls: [[51,25,3,2],[50,31,3,3],[14,38,3,2],[87,39,3,2],[54,75,6,3],[50,79,7,5],[43,81,2,3],[57,81,2,3]],
    pools: [[50,87,8,2.6],[50,94,10,4],[50,35,3,1.5]],
    butterflies: [[16,61],[79,46],[46,89]],
    secret: [51,85]
  };
  if (field) return {
    image: ACADEMY_PAINT.workshop,
    centre: [50,52],
    radius: [13,8],
    paths: [
      [[41,45],[36,40],[29,35]],
      [[59,45],[65,40],[72,35]],
      [[42,58],[34,64],[32,76],[29,79]],
      [[58,58],[65,64],[68,76],[73,79]]
    ],
    labels: [[25,38],[75,38],[23,79],[77,79]],
    facades: [
      '2,3 32,3 39,17 32,34 6,36',
      '66,6 76,1 95,2 99,32 69,35 65,24',
      '1,55 9,46 19,43 32,50 32,68 27,79 1,81',
      '70,53 88,42 99,51 99,80 74,79 69,68'
    ],
    lights: [[26,29],[32,29],[68,29],[75,30],[36,43],[64,43],[41,56],[60,56],[26,72],[31,71],[70,71],[76,72]],
    falls: [[17,41,2,3],[45,27,1.5,3],[50,34,2,3],[85,43,2,3],[55,79.5,4,4],[52.5,84,4.6,8.5],[48,88,1.8,4],[57,88,1.8,4]],
    pools: [[52,96,6,3.2],[50,37.7,3,1]],
    butterflies: [[36,76],[66,25],[13,48]],
    secret: [51,83]
  };
  if (portrait) return {
    image: ACADEMY_PAINT.courtPortrait,
    centre: [50,56],
    radius: [30,6],
    paths: [
      [[35,50],[32,47],[27,46],[24,44]],
      [[33,50],[30,46],[40,42],[50,41],[50,36],[49,29]],
      [[65,50],[69,47],[75,46],[79,44]],
      [[44,63],[34,67],[33,73],[28,79],[23,76]],
      [[56,63],[66,67],[67,73],[72,79],[81,76]]
    ],
    labels: [[20,45.5],[50,30],[80,45.5],[21,78],[79,78]],
    facades: [
      '4,36 22,32 38,36 37,44 6,44',
      '27,21 35,13 64,13 73,22 69,29 31,29',
      '65,36 78,30 86,32 96,38 95,44 65,44',
      '2,68 21,64 36,69 33,78 2,78',
      '65,70 73,63 96,59 99,77 67,77'
    ],
    lights: [[41,25],[57,25],[46,30],[54,30],[40,42],[60,42],[20,43],[30,43],[74,42],[84,42],[20,56],[80,56],[39,78],[62,78]],
    falls: [[11,29,4,4],[89,27,4,3],[65,32,3,2],[11,61,4,3],[55,67,4,3],[52,71,4,2],[18,83,7,5],[83,83,6,5]],
    pools: [[50,46,5,1.8],[51,75,6,1.4],[54,85,6,2.4],[50,91,11,2.7]],
    smoke: [[86,32]],
    butterflies: [[60,59],[38,38],[11,72]],
    secret: [50,79]
  };
  return {
    image: ACADEMY_PAINT.court,
    centre: [50.3,69],
    radius: [13.5,8.5],
    paths: [
      [[42,60],[36,56],[38,50],[35,47],[28,43],[25,37]],
      [[43,60],[37,55],[38,51],[46,46],[50,44],[51,40],[50,36]],
      [[59,60],[66,56],[64,50],[68,46],[73,43],[77,37]],
      [[39,74],[33,77],[26,76],[23,70]],
      [[61,74],[69,77],[77,76],[81,70]],
      [[50,84],[50,96]]
    ],
    labels: [[23,41],[50,38],[78,41],[20,76],[83,76]],
    facades: [
      '10,19 23,13 33,18 30,37 13,38',
      '37,26 42,5 59,5 64,26 61,35 39,35',
      '67,23 76,7 85,11 93,25 84,35 69,37',
      '4,51 21,43 33,50 29,68 23,74 6,70',
      '69,60 76,54 79,45 96,33 99,71 74,71'
    ],
    lights: [[21,35],[28.5,35],[46,30],[55,30],[73.5,32],[80.4,32],[31,41],[70.4,41],[46,45],[54.5,45],[42,56],[58,56],[7.5,58],[30.5,58],[80,61],[91.5,61],[36,69],[65,69],[38,80],[60,80]],
    falls: [[6,39,2.6,9],[15,77,2,9],[43,42,1.5,4],[51.5,54,3,3],[90,76,3,8],[81.7,84,3,10]],
    pools: [[51,50,2,1.6],[52,57,3,.6]],
    smoke: [[82.7,11]],
    butterflies: [[39,62],[59,79],[69,40],[18,79]],
    secret: [51.5,52]
  };
}

// Build continuous routes through a shared network. Round each corner and
// sample at short intervals so a tap or a key release can stop partway.
function academyTrails(plan) {
  const [cx,cy] = plan.centre;
  const [rx,ry] = plan.radius;
  function plaza([x,y]) {
    return Math.hypot((x-cx)/rx,(y-cy)/ry) <= 1;
  }
  const distance = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1]);
  const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
  const tracks = plan.paths.map(path => {
    const points = [plan.centre, ...path];
    const result = [plan.centre];
    for (let i=1; i<points.length; i++) {
      const b = points[i];
      const a = mix(points[i-1],b,.5);
      const c = mix(b,points[i+1] || b,.5);
      if (i===1) result.push(a);
      for (let j=1; j<=10; j++) {
        const t = j/10;
        result.push(mix(mix(a,b,t),mix(b,c,t),t));
      }
    }
    return result;
  });
  function nearest(point) {
    let best = Infinity, trail = 0, step = 0;
    tracks.forEach((path,index) => path.forEach((p,i) => {
      const gap = distance(point,p);
      if (gap < best) {
        best = gap;
        trail = index;
        step = i;
      }
    }));
    return {trail,step,point:tracks[trail][step]};
  }
  function route(start,end) {
    const from = nearest(start);
    const to = nearest(end);
    const waypoints = [];
    if (!plaza(start) && !plaza(end) && from.trail===to.trail) {
      const path = tracks[from.trail];
      if (from.step<=to.step) return path.slice(from.step,to.step+1);
      return path.slice(to.step,from.step+1).reverse();
    }
    if (!plaza(start)) {
      waypoints.push(...tracks[from.trail].slice(0,from.step+1).reverse().filter(p=>!plaza(p)));
    }
    if (plaza(end)) waypoints.push(end);
    else waypoints.push(...tracks[to.trail].slice(0,to.step+1).filter(p=>!plaza(p)));
    return waypoints;
  }
  return {route,tracks,plaza,nearest,distance};
}

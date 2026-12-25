// Camera positions. `zone` drives door-to-door routing, `box` keeps the visitor inside the room.
export const VIEWS = {
  exterior: { label: 'Exterior', pos: [76, -27, -86], target: [0, -15.5, 0], fov: 36, zone: 'out', portrait: { target: [0, -34, 0], pos: [84, -44, -96] } },
  overview: { label: 'Floor plan', pos: [0, 42, -17.5], target: [0, 0, -0.2], fov: 31, zone: 'top' },
  living: { label: 'Living & Kitchen', pos: [-12.35, 1.58, 0.05], target: [-3.6, 0.98, -2.35], fov: 54, zone: 'L', box: [-12.6, 0.5, -6.6, 2.7, 2.6, 1.7], drift: [0.5, 0, -0.12], title: 'Living and dining', text: 'A curved bouclé sectional around a travertine table, with the bay on the open side.', portrait: { target: [-4.4, 0.9, -2.3] } },
  kitchen: { label: 'Kitchen', pos: [-5.7, 1.60, 0.35], target: [-0.1, 1.02, 4.4], fov: 56, zone: 'L', box: [-6.2, 0.5, -6.6, 2.7, 2.6, 6.2], drift: [0.35, 0, 0.1], title: 'Kitchen', text: 'Waterfall marble island for four, oak joinery and light tucked under every shelf.' },
  bedroom: { label: 'Master Bedroom', pos: [10.75, 1.55, -0.85], target: [4.6, 0.98, -4.05], fov: 54, zone: 'B', box: [3.4, 0.5, -6.6, 12.5, 2.6, -0.1], drift: [-0.4, 0, -0.2], title: 'Master bedroom', text: 'A king bed facing the water, with a reading corner in the bend of the glass.', portrait: { target: [5.0, 0.95, -3.5] } },
  bathroom: { label: 'Master Bath', pos: [7.45, 1.58, 6.35], target: [10.75, 0.95, 2.55], fov: 58, zone: 'A', box: [6.8, 0.5, 0.6, 12.6, 2.6, 6.75], drift: [0.25, 0, -0.25], title: 'Master bath', text: 'A freestanding tub at the window, twin vanities and a walk-in rain shower.', portrait: { target: [10.6, 0.95, 3.3] } },
};
const D1 = [[1.7, 1.6, -0.9], [4.3, 1.6, -0.88]], D2 = [[7.75, 1.6, -1.3], [7.75, 1.6, 1.5]], rev = (a) => [...a].reverse();
export const ROUTES = { LB: D1, BL: rev(D1), BA: D2, AB: rev(D2), LA: [...D1, ...D2], AL: rev([...D1, ...D2]), LL: [], outtop: [[40, 17, -62]], topout: [[40, 17, -62]], outL: [[10, 9, -40]], outB: [[30, 9, -36]], outA: [[34, 9, -26]] };
// 360 views opened from the plan: `at` places the numbered marker, `eye` the camera, `yaw` is degrees clockwise from the bay.
export const ROOMS = [
  { key: 'living', name: 'Living room', note: 'Curved glass, bay view', at: [-7.2, 0.8, -2.4], eye: [-4.9, 1.5, 0.5], yaw: -62 },
  { key: 'living', name: 'Dining', note: 'Seats eight at the window', at: [-0.75, 0.9, -3.75], eye: [-3.5, 1.5, -1.7], yaw: 52 },
  { key: 'kitchen', name: 'Kitchen', note: 'Marble island for four', at: [-1.7, 1, 3.5], eye: [-4.7, 1.55, 1.9], yaw: 124 },
  { key: 'bedroom', name: 'Master bedroom', note: 'King bed, reading corner', at: [6.0, 0.8, -3.7], eye: [10.0, 1.5, -1.5], yaw: -64 },
  { key: 'bathroom', name: 'Master bath', note: 'Freestanding tub, rain shower', at: [10.6, 0.8, 3.2], eye: [8.7, 1.5, 5.4], yaw: 42 },
  { key: 'living', name: 'Guest suite', note: 'Private corner, west light', at: [-9.6, 0.8, 4.6], eye: [-11.3, 1.5, 5.4], yaw: 82 },
];

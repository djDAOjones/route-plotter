// CORE-12 stage 1: the lists' own commands, beside the canvas's makers (sub-chat 244's plan, "Orchestrator's choice" 2;
// D322's widened seventh criterion). Moving a route changes the scene's route order, which is the drawing order: the
// first route is drawn first, under the rest, in each layer. Renaming a stop sets its label. Each is one undo step and
// keeps the
// selection; a move or a rename that changes nothing makes no step, as the store finds the project the same.
import type { Project } from '../../adapters/io/format';
import type { Command, Current, Refusal } from '../store/command';

/** Route `routeId` moved to place `to` (from 0) in the scene's route order, every other route in its order. */
export function moveRoute(routeId: string, to: number): Command {
  return {
    label: 'Move route',
    apply: (current): Current | Refusal => {
      const scene = current.project.scene;
      const moving = scene.routes.find((route) => route.id === routeId);
      if (moving === undefined) return { why: 'missing', what: `route ${routeId}` };
      if (!Number.isInteger(to) || to < 0 || to >= scene.routes.length) {
        return { why: 'missing', what: `place ${String(to + 1)}` };
      }
      const routes = scene.routes.filter((route) => route.id !== routeId);
      routes.splice(to, 0, moving);
      return { project: { ...current.project, scene: { ...scene, routes } }, selection: current.selection };
    },
  };
}

/** `project` with the label of stop `pointId` on route `routeId` set to `label`, or what is missing. */
export function withStopLabel(project: Project, routeId: string, pointId: string, label: string): Project | Refusal {
  const scene = project.scene;
  const route = scene.routes.find((each) => each.id === routeId);
  if (route === undefined) return { why: 'missing', what: `route ${routeId}` };
  const point = route.points.find((each) => each.id === pointId);
  if (point === undefined) return { why: 'missing', what: `point ${pointId}` };
  const points = route.points.map((each) => (each === point ? { ...each, label } : each));
  const routes = scene.routes.map((each) => (each === route ? { ...route, points } : each));
  return { ...project, scene: { ...scene, routes } };
}

/** The label of stop `pointId` on route `routeId` set to `label`; the store's check holds its length. */
export function renameStop(routeId: string, pointId: string, label: string): Command {
  return {
    label: 'Rename stop',
    apply: (current): Current | Refusal => {
      const project = withStopLabel(current.project, routeId, pointId, label);
      return 'why' in project ? project : { project, selection: current.selection };
    },
  };
}

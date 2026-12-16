// CORE-12 stage 1: the lists' own commands, beside the canvas's makers (sub-chat 244's plan, "Orchestrator's choice" 2;
// D322's widened seventh criterion). Moving a route changes the scene's route order, which is the drawing order: the
// first route is drawn first, under the rest, in each layer. Renaming a stop sets its label. Each is one undo step and
// keeps the
// selection; a move or a rename that changes nothing makes no step, as the store finds the project the same. Stage 6
// (D324, "Move along its route"): moving a point moves it along its own run (../../core/model/commands/order.ts).
import type { Project } from '../../adapters/io/format';
import { isOrderRefusal, movePointAlong } from '../../core/model/commands/order';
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

/**
 * Point `pointId` on route `routeId` moved `steps` places along its run, negative up the points list (CORE-12 stage 6).
 * One undo step, the selection kept: it names points by id, and a point keeps its id. A move the run cannot take is
 * refused with the core's own refusal, for the list to say why. Its label is not the canvas's "Move point", which
 * the canvas's words read as a point moved on the picture (../canvas/words.ts): this step's words are the list's own.
 */
export function reorderPoint(routeId: string, pointId: string, steps: number): Command {
  return {
    label: 'Move point along its route',
    apply: (current): Current | Refusal => {
      const scene = current.project.scene;
      const route = scene.routes.find((each) => each.id === routeId);
      if (route === undefined) return { why: 'missing', what: `route ${routeId}` };
      const moved = movePointAlong(route, pointId, steps);
      if (isOrderRefusal(moved)) return { why: 'refused-order', refusal: moved };
      if (moved === route) return current;
      const routes = scene.routes.map((each) => (each === route ? moved : each));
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

import { defineBoot } from '#q-app';
import { canDirective } from '../core/directives/can.directive';

export default defineBoot(({ app }) => {
  // Registrar directiva global v-can
  app.directive('can', canDirective);
});

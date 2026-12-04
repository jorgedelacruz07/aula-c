#include <math.h>
#include <stdio.h>

/* Los punteros deben apuntar a dos double distintos, vivos y modificables.
 * La función calcula; main se encarga de leer, validar y presentar. */
void resumir(double gas, double merma, double tarifa, double *costo, double *eficiencia);

int main(void) {
    double gas, merma, tarifa, costo, eficiencia;
    if (scanf("%lf %lf %lf", &gas, &merma, &tarifa) != 3
        || !isfinite(gas) || !isfinite(merma) || !isfinite(tarifa)
        || gas < 0.0 || merma < 0.0 || tarifa < 1.20 || tarifa > 5.00) {
        printf("Entrada invalida\n");
        return 1;
    }
    resumir(gas, merma, tarifa, &costo, &eficiencia);
    if (!isfinite(costo) || !isfinite(eficiencia)) {
        printf("Entrada invalida\n");
        return 1;
    }
    printf("Costo: %.2f | Eficiencia: %.2f\n", costo, eficiencia);
    return 0;
}

void resumir(double gas, double merma, double tarifa, double *costo, double *eficiencia) {
    *costo = gas * tarifa;
    *eficiencia = 100.0 - 2.50 * gas - 1.20 * merma;
    if (*eficiencia < 0.0) {
        *eficiencia = 0.0;
    }
}

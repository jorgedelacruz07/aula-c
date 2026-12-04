#include <math.h>
#include <stdio.h>

void acumular_lote(int bandejas, int capacidad, double anterior, double temperatura,
                   double minutos, double maxima, double humedad,
                   double *gas, double *merma, int *criticos);

int main(void) {
    int capacidad, bandejas, criticos = 0;
    double anterior, temperatura, minutos, maxima, humedad, gas = 0.0, merma = 0.0;
    if (scanf("%d %d %lf %lf %lf %lf %lf", &capacidad, &bandejas, &anterior,
              &temperatura, &minutos, &maxima, &humedad) != 7
        || capacidad < 4 || capacidad > 24 || bandejas <= 0
        || !isfinite(anterior) || !isfinite(temperatura) || !isfinite(minutos)
        || !isfinite(maxima) || !isfinite(humedad) || minutos <= 0.0 || humedad <= 0.0) {
        printf("Entrada invalida\n");
        return 1;
    }
    acumular_lote(bandejas, capacidad, anterior, temperatura, minutos, maxima, humedad,
                  &gas, &merma, &criticos);
    if (!isfinite(gas) || !isfinite(merma)) {
        printf("Entrada invalida\n");
        return 1;
    }
    printf("Gas: %.6f | Merma: %.6f | Criticos: %d\n", gas, merma, criticos);
    return 0;
}

/* Los tres punteros apuntan a acumuladores distintos inicializados por main.
 * El cambio de temperatura anterior corresponde al llamador, no a este módulo. */
void acumular_lote(int bandejas, int capacidad, double anterior, double temperatura,
                   double minutos, double maxima, double humedad,
                   double *gas, double *merma, int *criticos) {
    double ocupacion = (double)bandejas / (double)capacidad;
    double salto = fabs(temperatura - anterior);
    double consumo = (0.025 * minutos * (1.0 + 0.80 * ocupacion) + 0.008 * salto) * humedad;
    double perdida;
    if (temperatura > maxima || ocupacion > 0.90) {
        perdida = 0.12 * (temperatura / 100.0) * minutos * ocupacion;
        (*criticos)++;
    } else {
        perdida = 0.04 * (temperatura / 100.0) * minutos;
    }
    *gas += consumo;
    *merma += perdida;
}

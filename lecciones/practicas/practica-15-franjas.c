#include <math.h>
#include <stdio.h>

int main(void) {
    int piso_minimo, franjas;
    double capacidad, energia_total = 0.0, elongacion_total = 0.0;
    if (scanf("%d %lf %d", &piso_minimo, &capacidad, &franjas) != 3
        || !isfinite(capacidad) || capacidad < 300.0 || capacidad > 1000.0
        || franjas < 1 || franjas > 4) {
        printf("Entrada invalida\n");
        return 1;
    }
    /* El registro se procesa en flujo: no hace falta almacenar los viajes. */
    for (int franja = 1; franja <= franjas; franja++) {
        double demanda, peso, anterior = (double)piso_minimo;
        double energia = 0.0, elongacion = 0.0;
        int viajes = 0;
        if (scanf("%lf", &demanda) != 1 || !isfinite(demanda) || demanda <= 0.0) {
            printf("Entrada invalida\n");
            return 1;
        }
        while (1) {
            if (scanf("%lf", &peso) != 1 || !isfinite(peso)) {
                printf("Entrada invalida\n");
                return 1;
            }
            if (peso <= 0.0) {
                break;
            }
            int destino;
            if (scanf("%d", &destino) != 1) {
                printf("Entrada invalida\n");
                return 1;
            }
            double salto = fabs((double)destino - anterior) + 1.0;
            double razon = peso / capacidad;
            energia += 0.020 * salto * (1.0 + 1.5 * razon) * demanda;
            if (razon > 0.80) {
                elongacion += 0.0050 * salto * razon * razon * demanda;
            } else {
                elongacion += 0.0015 * salto * razon;
            }
            if (!isfinite(energia) || !isfinite(elongacion)) {
                printf("Entrada invalida\n");
                return 1;
            }
            anterior = (double)destino;
            viajes++;
        }
        printf("Franja %d: viajes=%d energia=%.6f elongacion=%.6f\n",
               franja, viajes, energia, elongacion);
        energia_total += energia;
        elongacion_total += elongacion;
    }
    if (!isfinite(energia_total) || !isfinite(elongacion_total)) {
        printf("Entrada invalida\n");
        return 1;
    }
    printf("Total: energia=%.6f elongacion=%.6f\n", energia_total, elongacion_total);
    return 0;
}

#include <math.h>
#include <stdio.h>

/* Una franja empieza en -1; el centinela no tiene destino asociado.
 * Capacidad de 500 kg y demanda 1: constantes para concentrar la traza. */
int main(void) {
    int destino, viajes = 0;
    double anterior = -1.0, peso, energia = 0.0, elongacion = 0.0;
    while (1) {
        if (scanf("%lf", &peso) != 1 || !isfinite(peso)) {
            printf("Entrada invalida\n");
            return 1;
        }
        if (peso <= 0.0) {
            break;
        }
        if (scanf("%d", &destino) != 1) {
            printf("Entrada invalida\n");
            return 1;
        }
        double salto = fabs((double)destino - anterior) + 1.0;
        double ocupacion = peso / 500.0;
        energia += 0.020 * salto * (1.0 + 1.5 * ocupacion);
        if (ocupacion > 0.80) {
            elongacion += 0.0050 * salto * ocupacion * ocupacion;
        } else {
            elongacion += 0.0015 * salto * ocupacion;
        }
        if (!isfinite(energia) || !isfinite(elongacion)) {
            printf("Entrada invalida\n");
            return 1;
        }
        anterior = (double)destino;
        viajes++;
    }
    /* El estado derivado se calcula después de acumular todos los viajes. */
    double vida = 100.0 - 150.0 * elongacion;
    if (vida < 0.0) {
        vida = 0.0;
    }
    printf("Viajes: %d | Energia: %.6f | Vida: %.2f\n", viajes, energia, vida);
    return 0;
}

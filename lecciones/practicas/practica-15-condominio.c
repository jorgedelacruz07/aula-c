#include <math.h>
#include <stdio.h>

int main(void) {
    int minimo, maximo, cantidad;
    double tarifa;
    if (scanf("%d %d", &minimo, &maximo) != 2
        || scanf("%d", &cantidad) != 1 || scanf("%lf", &tarifa) != 1 || !isfinite(tarifa)) {
        printf("Entrada invalida\n");
        return 1;
    }
    if (minimo < -5 || maximo > 40 || (double)maximo - (double)minimo < 5.0
        || cantidad < 1 || cantidad > 6 || tarifa < 0.50 || tarifa > 2.50) {
        printf("Edificio invalido\n");
        return 0;
    }
    /* El edificio conserva únicamente costo total y el primer mínimo válido. */
    int evaluados = 0, critico = 0;
    double costo_total = 0.0, menor_vida = 100.0;
    for (int id = 1; id <= cantidad; id++) {
        double capacidad;
        int franjas;
        if (scanf("%lf", &capacidad) != 1 || scanf("%d", &franjas) != 1 || !isfinite(capacidad)) {
            printf("Entrada invalida\n");
            return 1;
        }
        if (capacidad < 300.0 || capacidad > 1000.0 || franjas < 1 || franjas > 4) {
            printf("Ascensor %d omitido\n", id);
        } else {
            /* Estos objetos se reinician por ascensor, no por franja. */
            double energia_unidad = 0.0, elongacion_unidad = 0.0;
            int sobrecargas = 0;
            evaluados++;
            for (int franja = 1; franja <= franjas; franja++) {
                /* Cada franja empieza estacionada en el mínimo y sin viajes. */
                double demanda, peso, anterior = (double)minimo;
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
                        sobrecargas++;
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
                printf("Ascensor %d / Franja %d: viajes=%d energia=%.6f elongacion=%.6f\n",
                       id, franja, viajes, energia, elongacion);
                energia_unidad += energia;
                elongacion_unidad += elongacion;
            }
            /* Los contadores de la unidad sobreviven a todas sus franjas. */
            double costo = energia_unidad * tarifa;
            double vida = 100.0 - 150.0 * elongacion_unidad;
            if (!isfinite(costo) || !isfinite(vida)) {
                printf("Entrada invalida\n");
                return 1;
            }
            if (vida < 0.0) {
                vida = 0.0;
            }
            costo_total += costo;
            if (!isfinite(costo_total)) {
                printf("Entrada invalida\n");
                return 1;
            }
            /* La primera unidad también puede tener vida 100; un empate no la reemplaza. */
            if (critico == 0 || vida < menor_vida) {
                critico = id;
                menor_vida = vida;
            }
            printf("Ascensor %d: costo=%.2f vida=%.2f sobrecargas=%d\n", id, costo, vida, sobrecargas);
            if (vida < 60.0) {
                printf("Revisar cable %d\n", id);
            }
        }
    }
    printf("Total: evaluados=%d costo=%.2f\n", evaluados, costo_total);
    if (evaluados > 0) {
        printf("Critico: %d vida=%.2f\n", critico, menor_vida);
    }
    return 0;
}

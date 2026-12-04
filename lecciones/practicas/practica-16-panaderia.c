#include <math.h>
#include <stdio.h>

int planta_valida(double minimo, double maximo, int cantidad, double tarifa);
int horno_valido(int capacidad, int turnos);
void agregar_lote(int bandejas, int capacidad, double anterior, double temperatura,
                  double minutos, double maxima, double humedad,
                  double *gas, double *merma, int *criticos);
void evaluar_horno(double gas, double merma, double tarifa, double *costo, double *eficiencia);

int main(void) {
    double minimo, maximo, tarifa;
    int cantidad;
    if (scanf("%lf %lf", &minimo, &maximo) != 2 || scanf("%d", &cantidad) != 1
        || scanf("%lf", &tarifa) != 1 || !isfinite(minimo) || !isfinite(maximo) || !isfinite(tarifa)) {
        printf("Entrada invalida\n");
        return 1;
    }
    if (!planta_valida(minimo, maximo, cantidad, tarifa)) {
        printf("Planta invalida\n");
        return 0;
    }
    /* Alcance de planta: el ID crítico puede seguir ausente hasta el final. */
    int auditados = 0, id_critico = 0;
    double costo_total = 0.0, menor_eficiencia = 100.0;
    for (int id = 1; id <= cantidad; id++) {
        int capacidad, turnos;
        if (scanf("%d", &capacidad) != 1 || scanf("%d", &turnos) != 1) {
            printf("Entrada invalida\n");
            return 1;
        }
        if (!horno_valido(capacidad, turnos)) {
            printf("Horno %d omitido\n", id);
        } else {
            /* Alcance de horno: los críticos se conservan entre sus turnos. */
            double gas_unidad = 0.0, merma_unidad = 0.0;
            int criticos = 0;
            auditados++;
            for (int turno = 1; turno <= turnos; turno++) {
                /* Alcance de turno: reiniciar temperatura también cambia el primer salto. */
                double humedad, anterior = minimo, gas = 0.0, merma = 0.0;
                int bandejas, lotes = 0;
                if (scanf("%lf", &humedad) != 1 || !isfinite(humedad) || humedad <= 0.0) {
                    printf("Entrada invalida\n");
                    return 1;
                }
                while (1) {
                    if (scanf("%d", &bandejas) != 1) {
                        printf("Entrada invalida\n");
                        return 1;
                    }
                    if (bandejas <= 0) {
                        break;
                    }
                    double temperatura, minutos;
                    if (scanf("%lf", &temperatura) != 1 || scanf("%lf", &minutos) != 1
                        || !isfinite(temperatura) || !isfinite(minutos) || minutos <= 0.0) {
                        printf("Entrada invalida\n");
                        return 1;
                    }
                    agregar_lote(bandejas, capacidad, anterior, temperatura, minutos, maximo,
                                  humedad, &gas, &merma, &criticos);
                    if (!isfinite(gas) || !isfinite(merma)) {
                        printf("Entrada invalida\n");
                        return 1;
                    }
                    anterior = temperatura;
                    lotes++;
                }
                printf("Horno %d / Turno %d: lotes=%d gas=%.6f merma=%.6f\n", id, turno, lotes, gas, merma);
                gas_unidad += gas;
                merma_unidad += merma;
            }
            if (!isfinite(gas_unidad) || !isfinite(merma_unidad)) {
                printf("Entrada invalida\n");
                return 1;
            }
            double costo, eficiencia;
            evaluar_horno(gas_unidad, merma_unidad, tarifa, &costo, &eficiencia);
            if (!isfinite(costo) || !isfinite(eficiencia)) {
                printf("Entrada invalida\n");
                return 1;
            }
            costo_total += costo;
            if (!isfinite(costo_total)) {
                printf("Entrada invalida\n");
                return 1;
            }
            /* El ID original y la comparación estricta resuelven omisiones y empates. */
            if (id_critico == 0 || eficiencia < menor_eficiencia) {
                id_critico = id;
                menor_eficiencia = eficiencia;
            }
            printf("Horno %d: costo=%.2f eficiencia=%.2f criticos=%d\n", id, costo, eficiencia, criticos);
            if (eficiencia < 55.0) {
                printf("Revisar horno %d\n", id);
            }
        }
    }
    printf("Total: auditados=%d costo=%.2f\n", auditados, costo_total);
    if (auditados > 0) {
        printf("Critico: %d eficiencia=%.2f\n", id_critico, menor_eficiencia);
    }
    return 0;
}

int planta_valida(double minimo, double maximo, int cantidad, double tarifa) {
    return isfinite(minimo) && isfinite(maximo) && isfinite(tarifa)
        && minimo >= 140.0 && minimo <= 180.0 && maximo >= 200.0 && maximo <= 260.0
        && maximo - minimo >= 30.0 && cantidad >= 1 && cantidad <= 8
        && tarifa >= 1.20 && tarifa <= 5.00;
}

int horno_valido(int capacidad, int turnos) {
    return capacidad >= 4 && capacidad <= 24 && turnos >= 1 && turnos <= 4;
}

/* La copia del puntero permite alcanzar el acumulador del llamador;
 * los parámetros numéricos siguen siendo copias que el módulo solo consulta. */
void agregar_lote(int bandejas, int capacidad, double anterior, double temperatura,
                  double minutos, double maxima, double humedad,
                  double *gas, double *merma, int *criticos) {
    double ocupacion = (double)bandejas / (double)capacidad;
    double salto = fabs(temperatura - anterior);
    *gas += (0.025 * minutos * (1.0 + 0.80 * ocupacion) + 0.008 * salto) * humedad;
    if (temperatura > maxima || ocupacion > 0.90) {
        *merma += 0.12 * (temperatura / 100.0) * minutos * ocupacion;
        (*criticos)++;
    } else {
        *merma += 0.04 * (temperatura / 100.0) * minutos;
    }
}

void evaluar_horno(double gas, double merma, double tarifa, double *costo, double *eficiencia) {
    *costo = gas * tarifa;
    *eficiencia = 100.0 - 2.50 * gas - 1.20 * merma;
    if (*eficiencia < 0.0) {
        *eficiencia = 0.0;
    }
}

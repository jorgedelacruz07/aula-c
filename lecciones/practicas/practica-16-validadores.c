#include <math.h>
#include <stdio.h>

int planta_valida(double minimo, double maximo, int cantidad, double tarifa);
int horno_valido(int capacidad, int turnos);

int main(void) {
    double minimo, maximo, tarifa;
    int cantidad, capacidad, turnos;
    if (scanf("%lf %lf", &minimo, &maximo) != 2 || scanf("%d", &cantidad) != 1
        || scanf("%lf", &tarifa) != 1 || scanf("%d", &capacidad) != 1 || scanf("%d", &turnos) != 1
        || !isfinite(minimo) || !isfinite(maximo) || !isfinite(tarifa)) {
        printf("Entrada invalida\n");
        return 1;
    }
    /* Aquí se ensayan ambos contratos por separado: no se inicia una auditoría. */
    if (planta_valida(minimo, maximo, cantidad, tarifa)) {
        printf("Planta: valida\n");
    } else {
        printf("Planta: invalida\n");
    }
    if (horno_valido(capacidad, turnos)) {
        printf("Horno: valido\n");
    } else {
        printf("Horno: invalido\n");
    }
    return 0;
}

int planta_valida(double minimo, double maximo, int cantidad, double tarifa) {
    /* La amplitud es otra condición: dos extremos válidos no la garantizan. */
    return isfinite(minimo) && isfinite(maximo) && isfinite(tarifa)
        && minimo >= 140.0 && minimo <= 180.0 && maximo >= 200.0 && maximo <= 260.0
        && maximo - minimo >= 30.0 && cantidad >= 1 && cantidad <= 8
        && tarifa >= 1.20 && tarifa <= 5.00;
}

int horno_valido(int capacidad, int turnos) {
    return capacidad >= 4 && capacidad <= 24 && turnos >= 1 && turnos <= 4;
}

"""Referencia opcional con pandas: lee los CSV originales, sin usar el motor JS."""
from pathlib import Path
import json
import math
import pandas as pd

DATA = Path(__file__).resolve().parents[1] / 'public' / 'data'

def read(name):
    frame = pd.read_csv(DATA / name, dtype='string', keep_default_na=False, encoding='utf-8-sig')
    return frame.map(lambda value: value.removeprefix("'").strip())

def calculate(with_lot=False):
    frame = read('00_Descarga_CMMS.csv')
    if with_lot:
        frame = pd.concat([frame, read('07_Lote_prueba.csv')], ignore_index=True)
    received = len(frame)
    unique = frame.drop_duplicates().copy()
    duplicates = received - len(unique)
    for field in ['Fecha_creación', 'Fecha_inicio', 'Fecha_fin']:
        unique[field] = pd.to_datetime(unique[field], format='%d-%m-%Y %H:%M', errors='coerce')
    for field in ['Downtime_h', 'Costo_total_CLP']:
        unique[field] = pd.to_numeric(unique[field], errors='coerce')
    inverted = unique['Fecha_fin'] < unique['Fecha_inicio']
    treated = unique.loc[~inverted]
    candidate = ((treated['Tipo_mantenimiento'] == 'Correctivo') & (treated['Planificado'] == 'No')
                 & (treated['Aviso'] != '') & (treated['Fecha_creación'] >= '2025-01-01')
                 & (treated['Fecha_creación'] < '2026-01-01'))
    closed = (candidate & treated['Estado'].str.upper().isin(['CERRADA', 'CERRADO'])
              & treated['Fecha_fin'].notna() & (treated['Fecha_fin'] < '2026-01-01'))
    cohort = treated.loc[closed]
    return {'recibidas': received, 'duplicados': duplicates, 'excluidas': int(inverted.sum()),
            'tratadas': len(treated), 'avisos': int(cohort['Aviso'].nunique()),
            'detencion_h': float(cohort['Downtime_h'].sum()),
            'costo_CLP': float(cohort['Costo_total_CLP'].sum()),
            'modos': int(cohort['Modo_falla'].nunique()), 'pendientes': int((candidate & ~closed).sum())}

expected = [
    {'recibidas':1587,'duplicados':0,'excluidas':106,'tratadas':1481,'avisos':327,'detencion_h':2580.5,'costo_CLP':511950484,'modos':42,'pendientes':55},
    {'recibidas':1591,'duplicados':1,'excluidas':106,'tratadas':1484,'avisos':328,'detencion_h':2586.5,'costo_CLP':513150484,'modos':42,'pendientes':56},
]
if __name__ == '__main__':
    for active, wanted in enumerate(expected):
        actual = calculate(bool(active))
        for field, value in wanted.items():
            assert math.isclose(actual[field], value, rel_tol=1e-12, abs_tol=1e-6), (field, actual[field], value)
        print(('BASE + LOTE' if active else 'BASE') + ': ' + json.dumps(actual, ensure_ascii=False))
    print('Comparación independiente con pandas: OK.')

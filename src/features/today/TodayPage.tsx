import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  AlertTriangle,
  CalendarOff,
  CheckCircle2,
  Clock3,
  ListTodo,
  Pencil,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { SectionCard } from '@/components/common/SectionCard';
import { StatCard } from '@/components/common/StatCard';
import { SubjectLabel } from '@/components/common/SubjectLabel';
import { useFeedback } from '@/components/feedback/FeedbackProvider';
import { useAppData } from '@/features/app-data/AppDataContext';
import { useHolidays } from '@/features/holidays/useHolidays';
import { planificarHoy } from '@/features/planner/planner';
import { availabilitySchema } from '@/features/planner/plannerSchema';
import { formatDate, formatLongDate, getTodayInSantiago } from '@/utils/dates';
import {
  MAX_DAILY_MINUTES,
  WEEKDAY_FULL_LABELS,
  WEEKDAY_LABELS,
} from '@/utils/constants';

export function TodayPage() {
  const navigate = useNavigate();
  const { data, updateAvailability } = useAppData();
  const { notify } = useFeedback();
  const today = getTodayInSantiago();
  const year = today.slice(0, 4);
  const { status, holidays, error, retry } = useHolidays(year);

  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [availabilityDraft, setAvailabilityDraft] = useState<string[]>([]);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  const plan = useMemo(
    () =>
      planificarHoy({
        date: today,
        tasks: data.tasks,
        evaluations: data.evaluations,
        availability: data.availability,
        holidays,
      }),
    [today, data.tasks, data.evaluations, data.availability, holidays],
  );

  const firstName = data.student.name.split(' ')[0] ?? data.student.name;
  const totalWeekMinutes = data.availability.reduce((total, value) => total + value, 0);
  const assignedPercent =
    plan.availableMinutes === 0
      ? 0
      : Math.round((plan.assignedMinutes / plan.availableMinutes) * 100);

  const openAvailability = () => {
    setAvailabilityDraft(data.availability.map((value) => String(value)));
    setAvailabilityError(null);
    setAvailabilityOpen(true);
  };

  const saveAvailability = () => {
    const values = availabilityDraft.map((value) => Number(value));
    const result = availabilitySchema.safeParse(values);
    if (!result.success) {
      setAvailabilityError(
        result.error.issues[0]?.message ??
          `Usa minutos enteros entre 0 y ${MAX_DAILY_MINUTES} para cada día.`,
      );
      return;
    }

    if (updateAvailability(result.data)) {
      setAvailabilityOpen(false);
      notify('Disponibilidad semanal actualizada.');
    }
  };

  return (
    <Box>
      <PageHeader
        title={`Hola, ${firstName}`}
        subtitle={`${formatLongDate(today)} · Este es tu plan de estudio para hoy.`}
        actions={
          <Button
            variant="contained"
            startIcon={<Pencil size={17} />}
            onClick={openAvailability}
          >
            Editar disponibilidad
          </Button>
        }
      />

      <Stack spacing={2} sx={{ mb: 3 }}>
        {status === 'loading' && (
          <Alert
            severity="info"
            icon={<CircularProgress size={18} color="inherit" />}
            data-testid="holidays-loading"
          >
            Consultando los feriados de Chile para hoy…
          </Alert>
        )}
        {status === 'error' && (
          <Alert
            severity="warning"
            action={
              <Button color="inherit" size="small" onClick={retry} startIcon={<RefreshCw size={15} />}>
                Reintentar
              </Button>
            }
          >
            {error} Mientras tanto, el plan usa los datos guardados en tu dispositivo.
          </Alert>
        )}
        {status === 'success' && plan.isHoliday && (
          <Alert severity="success" icon={<CalendarOff size={20} />}>
            {`Hoy es feriado en Chile${
              plan.holidayName ? `: ${plan.holidayName}` : ''
            }. No se asigna tiempo de estudio automáticamente.`}
          </Alert>
        )}
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 2,
          mb: 3,
        }}
      >
        <StatCard
          label="Minutos disponibles"
          value={`${plan.availableMinutes} min`}
          helper={plan.isHoliday ? 'Feriado: descanso' : `${totalWeekMinutes} min esta semana`}
          icon={<Clock3 size={21} />}
          color="#2563EB"
        />
        <StatCard
          label="Planificado"
          value={`${plan.assignedMinutes} min`}
          helper={`${plan.items.length} ${plan.items.length === 1 ? 'actividad' : 'actividades'}`}
          icon={<ListTodo size={21} />}
          color="#7C3AED"
        />
        <StatCard
          label="Tiempo libre"
          value={`${plan.freeMinutes} min`}
          helper={assignedPercent > 0 ? `${assignedPercent}% de tu día usado` : 'Sin planificar'}
          icon={<CheckCircle2 size={21} />}
          color="#059669"
        />
        <StatCard
          label="Excedente"
          value={`${plan.overflowMinutes} min`}
          helper={plan.overflowMinutes > 0 ? 'Queda para otro día' : 'Todo cabe hoy'}
          icon={<AlertTriangle size={21} />}
          color={plan.overflowMinutes > 0 ? '#DC2626' : '#059669'}
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.4fr) minmax(0, 1fr)' },
          gap: 2.5,
        }}
      >
        <SectionCard
          title="Plan de hoy"
          subtitle="Primero lo vencido, luego lo que vence antes y lo de mayor prioridad"
          action={
            <Chip
              label={`${plan.assignedMinutes} / ${plan.availableMinutes} min`}
              color="primary"
              variant="outlined"
              size="small"
            />
          }
        >
          {plan.items.length === 0 ? (
            <EmptyState
              compact
              icon={<CheckCircle2 size={24} />}
              title={plan.isHoliday ? 'Hoy es feriado' : 'No hay estudio planificado'}
              description={
                plan.isHoliday
                  ? 'Aprovecha para descansar. El plan vuelve mañana.'
                  : plan.overflowMinutes > 0
                    ? 'No tienes minutos disponibles hoy o no hay actividades pendientes.'
                    : 'No tienes actividades pendientes para hoy.'
              }
              action={
                !plan.isHoliday && (
                  <Button variant="outlined" onClick={openAvailability}>
                    Ajustar disponibilidad
                  </Button>
                )
              }
            />
          ) : (
            <Stack spacing={1.5}>
              {plan.items.map((item) => {
                const subject = data.subjects.find(
                  (candidate) => candidate.id === item.subjectId,
                );
                return (
                  <Card key={`${item.kind}-${item.id}`} variant="outlined">
                    <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        justifyContent="space-between"
                        spacing={1.25}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                              {item.title}
                            </Typography>
                            <Chip
                              size="small"
                              label={item.kind === 'task' ? 'Tarea' : 'Evaluación'}
                              color={item.kind === 'task' ? 'primary' : 'secondary'}
                              variant="outlined"
                            />
                            {item.overdue && (
                              <Chip size="small" label="Vencida" color="error" />
                            )}
                          </Stack>
                          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 0.75 }}>
                            <SubjectLabel subject={subject} />
                            <Typography variant="caption" color="text.secondary">
                              Vence {formatDate(item.dueDate)}
                            </Typography>
                          </Stack>
                        </Box>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box sx={{ minWidth: 96 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                              {item.allocatedMinutes} de {item.estimatedMinutes} min
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={
                                item.estimatedMinutes === 0
                                  ? 0
                                  : Math.round(
                                      (item.allocatedMinutes / item.estimatedMinutes) * 100,
                                    )
                              }
                              sx={{ mt: 0.75, height: 7, borderRadius: 99 }}
                            />
                          </Box>
                          <Button
                            size="small"
                            onClick={() =>
                              navigate(
                                item.kind === 'task'
                                  ? `/tareas?editar=${item.id}`
                                  : `/evaluaciones?editar=${item.id}`,
                              )
                            }
                          >
                            Abrir
                          </Button>
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          )}
        </SectionCard>

        <Stack spacing={2.5}>
          <SectionCard
            title="Tu disponibilidad semanal"
            subtitle={`${Math.round((totalWeekMinutes / 60) * 10) / 10} horas declaradas`}
            action={
              <Button size="small" onClick={openAvailability}>
                Editar
              </Button>
            }
          >
            <Stack spacing={1.1}>
              {data.availability.map((minutes, index) => (
                <Stack
                  key={WEEKDAY_LABELS[index]}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="body2" color="text.secondary">
                    {WEEKDAY_LABELS[index]}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {minutes} min
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </SectionCard>

          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1 }}>
                <Trophy size={19} color="#D97706" />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Consejo de estudio
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Si el excedente es alto, divide la tarea en pasos más pequeños o mueve
                minutos desde otro día. Estudia+ prioriza lo vencido para que no se
                acumule.
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      <Dialog
        open={availabilityOpen}
        onClose={() => setAvailabilityOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Disponibilidad semanal</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Indica cuántos minutos puedes estudiar cada día. Usa 0 si ese día no
            estudias.
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
              gap: 2,
            }}
          >
            {WEEKDAY_LABELS.map((label, index) => (
              <TextField
                key={label}
                label={`Minutos del ${WEEKDAY_FULL_LABELS[index]}`}
                type="number"
                value={availabilityDraft[index] ?? ''}
                onChange={(event) => {
                  const next = [...availabilityDraft];
                  next[index] = event.target.value;
                  setAvailabilityDraft(next);
                  setAvailabilityError(null);
                }}
                slotProps={{ htmlInput: { min: 0, max: MAX_DAILY_MINUTES, step: 5 } }}
                fullWidth
              />
            ))}
          </Box>
          {availabilityError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {availabilityError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setAvailabilityOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={saveAvailability}>
            Guardar disponibilidad
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

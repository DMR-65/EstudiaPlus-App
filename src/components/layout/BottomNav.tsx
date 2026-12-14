import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { mobileNavigationItems } from '@/components/layout/navigation';

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const current =
    mobileNavigationItems.find((item) => location.pathname.startsWith(item.path))?.path ??
    '/hoy';

  return (
    <Paper
      component="nav"
      aria-label="Navegación móvil"
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        display: { xs: 'block', md: 'none' },
        borderTop: '1px solid',
        borderColor: 'divider',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <BottomNavigation
        showLabels
        value={current}
        onChange={(_, value: string) => navigate(value)}
        sx={{ bgcolor: 'background.paper', height: 64 }}
      >
        {mobileNavigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <BottomNavigationAction
              key={item.path}
              value={item.path}
              label={item.label}
              icon={<Icon size={21} strokeWidth={2} />}
            />
          );
        })}
      </BottomNavigation>
    </Paper>
  );
}

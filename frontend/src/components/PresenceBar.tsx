import { Avatar, AvatarGroup, Box, Chip, Tooltip } from '@mui/material';
import CircleIcon from '@mui/icons-material/Circle';

export interface Collaborator {
  clientId: number;
  name: string;
  color: string;
}

interface PresenceBarProps {
  collaborators: Collaborator[];
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
}

const STATUS_LABEL: Record<PresenceBarProps['connectionStatus'], string> = {
  connecting: 'Connecting…',
  connected: 'Live',
  disconnected: 'Offline',
};

const STATUS_COLOR: Record<PresenceBarProps['connectionStatus'], 'default' | 'success' | 'warning'> = {
  connecting: 'warning',
  connected: 'success',
  disconnected: 'default',
};

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function PresenceBar({ collaborators, connectionStatus }: PresenceBarProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Chip
        size="small"
        icon={<CircleIcon sx={{ fontSize: '10px !important' }} />}
        label={STATUS_LABEL[connectionStatus]}
        color={STATUS_COLOR[connectionStatus]}
        variant={connectionStatus === 'connected' ? 'filled' : 'outlined'}
        data-testid="connection-status"
      />
      <AvatarGroup max={5} data-testid="presence-avatars">
        {collaborators.map((c) => (
          <Tooltip key={c.clientId} title={c.name}>
            <Avatar sx={{ bgcolor: c.color, width: 28, height: 28, fontSize: 12 }}>
              {initials(c.name)}
            </Avatar>
          </Tooltip>
        ))}
      </AvatarGroup>
    </Box>
  );
}

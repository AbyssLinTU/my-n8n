import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Canvas from '../canvas/Canvas';
import { createQueryWrapper } from './test-utils';

jest.mock('@xyflow/react', () => ({
  ReactFlow: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="react-flow-canvas">{children}</div>
  ),
  Controls: () => <div data-testid="react-flow-controls" />,
  Background: () => <div data-testid="react-flow-background" />,
  MiniMap: () => <div data-testid="react-flow-minimap" />,
  Position: { Left: 'left', Right: 'right', Top: 'top', Bottom: 'bottom' },
  Handle: () => <div data-testid="react-flow-handle" />,
  BackgroundVariant: { Dots: 'dots' },
  MarkerType: { ArrowClosed: 'arrowclosed' },
  useNodesState: (initial: any) => {
    const [nodes, setNodes] = React.useState(initial);
    const onNodesChange = jest.fn();
    return [nodes, setNodes, onNodesChange];
  },
  useEdgesState: (initial: any) => {
    const [edges, setEdges] = React.useState(initial);
    const onEdgesChange = jest.fn();
    return [edges, setEdges, onEdgesChange];
  },
  addEdge: jest.fn(),
}));

describe('Canvas', () => {
  it('renders the header bar with title and auth links', () => {
    render(<Canvas />, { wrapper: createQueryWrapper() });

    expect(screen.getByText('Workflow Canvas Editor')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add node/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /test workflow/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /sign up/i })).toBeInTheDocument();
  });

  it('opens node preset drawer when Add node button is clicked', () => {
    render(<Canvas />, { wrapper: createQueryWrapper() });

    const addNodeBtn = screen.getByRole('button', { name: /add node/i });
    fireEvent.click(addNodeBtn);

    expect(screen.getByText('Add Node')).toBeInTheDocument();
    expect(screen.getByText('Cron Schedule')).toBeInTheDocument();
    expect(screen.getByText('Code Script')).toBeInTheDocument();
    expect(screen.getByText('Telegram Bot')).toBeInTheDocument();
  });

  it('toggles workflow execution status when Test workflow is clicked', () => {
    render(<Canvas />, { wrapper: createQueryWrapper() });

    const testBtn = screen.getByRole('button', { name: /test workflow/i });
    fireEvent.click(testBtn);

    expect(screen.getByText('Running...')).toBeInTheDocument();
  });
});

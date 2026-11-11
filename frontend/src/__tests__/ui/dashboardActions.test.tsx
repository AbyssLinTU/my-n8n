import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmDialog, ActionMenu } from '../../components/ui';

describe('ConfirmDialog', () => {
  it('renders nothing when closed', () => {
    const { container } = render(
      <ConfirmDialog open={false} title="T" description="D" onConfirm={jest.fn()} onCancel={jest.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('calls onConfirm and onCancel', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    render(
      <ConfirmDialog open title="Delete?" description="Gone" confirmLabel="Delete" onConfirm={onConfirm} onCancel={onCancel} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape', () => {
    const onCancel = jest.fn();
    render(<ConfirmDialog open title="T" description="D" onConfirm={jest.fn()} onCancel={onCancel} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalled();
  });
});

describe('ActionMenu', () => {
  it('opens on click and runs the selected item', () => {
    const onOpen = jest.fn();
    const onDelete = jest.fn();
    render(
      <ActionMenu
        items={[
          { label: 'Open in editor', onSelect: onOpen },
          { label: 'Delete', tone: 'danger', onSelect: onDelete },
        ]}
      />
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'More actions' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes when clicking outside', () => {
    render(<ActionMenu items={[{ label: 'Copy ID', onSelect: jest.fn() }]} />);
    fireEvent.click(screen.getByRole('button', { name: 'More actions' }));
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

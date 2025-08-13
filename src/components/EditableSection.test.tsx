import { render, screen, fireEvent } from '@testing-library/react';
import { EditableSection } from './EditableSection';

// Mock the components we import
jest.mock('@/components/ui/button', () => ({
  Button: (props: any) => {
    const { children, onClick, variant, size, disabled, className, ...rest } = props;
    return (
      <button 
        onClick={onClick} 
        disabled={disabled}
        className={className}
        data-testid={rest['data-testid']}
        {...rest}
      >
        {children}
      </button>
    );
  },
}));

jest.mock('@/components/ui/textarea', () => ({
  Textarea: (props: any) => {
    const { value, onChange, onKeyDown, className, ref, ...rest } = props;
    return (
      <textarea
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        className={className}
        ref={ref}
        data-testid="editable-textarea"
        {...rest}
      />
    );
  },
}));

jest.mock('@/components/ui/input', () => ({
  Input: (props: any) => {
    const { value, onChange, className, ...rest } = props;
    return (
      <input
        value={value}
        onChange={onChange}
        className={className}
        data-testid="editable-input"
        {...rest}
      />
    );
  },
}));

// Mock Lucide icons
jest.mock('lucide-react', () => ({
  Pencil: () => <div data-testid="pencil-icon" />,
  Check: () => <div data-testid="check-icon" />,
  X: () => <div data-testid="x-icon" />,
  Plus: () => <div data-testid="plus-icon" />,
  Trash2: () => <div data-testid="trash2-icon" />,
  MoveUp: () => <div data-testid="moveup-icon" />,
  MoveDown: () => <div data-testid="movedown-icon" />,
}));

describe('EditableSection', () => {
  const mockOnSave = jest.fn();
  const mockOnAddItem = jest.fn();
  const mockOnRemoveSection = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders text content in preview mode', () => {
    const props = {
      title: 'Test Section',
      content: 'This is a test text content',
      type: 'text' as const,
      onSave: mockOnSave,
    };

    render(<EditableSection {...props} />);

    expect(screen.getByText('Test Section')).toBeInTheDocument();
    expect(screen.getByText('This is a test text content')).toBeInTheDocument();
    expect(screen.getByTestId('pencil-icon')).toBeInTheDocument();
  });

  it('renders list content in preview mode', () => {
    const props = {
      title: 'Test List',
      content: ['Item 1', 'Item 2', 'Item 3'],
      type: 'list' as const,
      onSave: mockOnSave,
    };

    render(<EditableSection {...props} />);

    expect(screen.getByText('Test List')).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
    expect(screen.getByText('Item 3')).toBeInTheDocument();
  });

  it('renders complex list content in preview mode', () => {
    const props = {
      title: 'Test Complex List',
      content: [
        { name: 'John', role: 'Developer' },
        { name: 'Sarah', role: 'Designer' }
      ],
      type: 'complex-list' as const,
      onSave: mockOnSave,
    };

    render(<EditableSection {...props} />);

    expect(screen.getByText('Test Complex List')).toBeInTheDocument();
    // Check for individual parts of the text using getAllByText
    expect(screen.getAllByText('John')).toHaveLength(1);
    expect(screen.getAllByText('Developer')).toHaveLength(1);
    expect(screen.getAllByText('Sarah')).toHaveLength(1);
    expect(screen.getAllByText('Designer')).toHaveLength(1);
  });

  it('switches to edit mode when pencil icon is clicked', () => {
    const props = {
      title: 'Test Section',
      content: 'This is a test text content',
      type: 'text' as const,
      onSave: mockOnSave,
    };

    render(<EditableSection {...props} />);

    const editButton = screen.getByTestId('pencil-icon').closest('button');
    fireEvent.click(editButton);

    expect(screen.getByTestId('editable-textarea')).toBeInTheDocument();
    expect(screen.getByTestId('check-icon')).toBeInTheDocument();
    expect(screen.getByTestId('x-icon')).toBeInTheDocument();
  });

  it('calls onSave with updated content when save button is clicked', () => {
    const props = {
      title: 'Test Section',
      content: 'Original content',
      type: 'text' as const,
      onSave: mockOnSave,
    };

    render(<EditableSection {...props} />);

    // Switch to edit mode
    const editButton = screen.getByTestId('pencil-icon').closest('button');
    fireEvent.click(editButton);

    // Update content
    const textarea = screen.getByTestId('editable-textarea');
    fireEvent.change(textarea, { target: { value: 'Updated content' } });

    // Save changes
    const saveButton = screen.getByTestId('check-icon').closest('button');
    fireEvent.click(saveButton);

    expect(mockOnSave).toHaveBeenCalledWith('Updated content');
  });

  it('reverts to original content when cancel button is clicked', () => {
    const props = {
      title: 'Test Section',
      content: 'Original content',
      type: 'text' as const,
      onSave: mockOnSave,
    };

    render(<EditableSection {...props} />);

    // Switch to edit mode
    const editButton = screen.getByTestId('pencil-icon').closest('button');
    fireEvent.click(editButton);

    // Update content
    const textarea = screen.getByTestId('editable-textarea');
    fireEvent.change(textarea, { target: { value: 'Updated content' } });

    // Cancel changes
    const cancelButton = screen.getByTestId('x-icon').closest('button');
    fireEvent.click(cancelButton);

    // Should be back in preview mode with original content
    expect(screen.getByText('Original content')).toBeInTheDocument();
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it('calls onAddItem when add item button is clicked for complex list type', () => {
    const props = {
      title: 'Test Complex List',
      content: [{ name: 'John', role: 'Developer' }],
      type: 'complex-list' as const,
      onSave: mockOnSave,
      onAddItem: mockOnAddItem,
    };

    render(<EditableSection {...props} />);

    // Switch to edit mode
    const editButton = screen.getByTestId('pencil-icon').closest('button');
    fireEvent.click(editButton);

    // Click add item button
    const addItemButton = screen.getByText('Add Item').closest('button');
    fireEvent.click(addItemButton);

    expect(mockOnAddItem).toHaveBeenCalled();
  });

  it('calls onRemoveSection when trash icon is clicked and canRemoveSection is true', () => {
    const props = {
      title: 'Test Section',
      content: 'Test content',
      type: 'text' as const,
      onSave: mockOnSave,
      onRemoveSection: mockOnRemoveSection,
      canRemoveSection: true,
    };

    render(<EditableSection {...props} />);

    const removeButton = screen.getByTestId('trash2-icon').closest('button');
    fireEvent.click(removeButton);

    expect(mockOnRemoveSection).toHaveBeenCalled();
  });

  it('does not show remove section button when canRemoveSection is false', () => {
    const props = {
      title: 'Test Section',
      content: 'Test content',
      type: 'text' as const,
      onSave: mockOnSave,
      onRemoveSection: mockOnRemoveSection,
      canRemoveSection: false,
    };

    render(<EditableSection {...props} />);

    expect(screen.queryByTestId('trash2-icon')).not.toBeInTheDocument();
  });
});
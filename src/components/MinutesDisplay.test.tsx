import { render, screen, fireEvent } from '@testing-library/react';
import { MinutesDisplay } from './MinutesDisplay';

// Mock the components we import
jest.mock('@/components/ui/card', () => ({
  Card: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
  CardContent: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
  CardHeader: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
  CardTitle: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
  CardDescription: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
}));

jest.mock('@/components/ui/button', () => ({
  Button: (props: any) => {
    const { children, onClick, variant, size, disabled, ...rest } = props;
    return (
      <button 
        onClick={onClick} 
        disabled={disabled}
        data-testid={rest['data-testid']}
        {...rest}
      >
        {children}
      </button>
    );
  },
}));

jest.mock('@/components/EditableSection', () => ({
  EditableSection: (props: any) => {
    const { title } = props;
    return (
      <div data-testid={`editable-section-${title.toLowerCase().replace(/\s+/g, '-')}`}>
        {title} Section
      </div>
    );
  },
}));

jest.mock('@/components/ProFeatureIndicator', () => ({
  ProFeatureIndicator: (props: any) => {
    const { featureName } = props;
    return (
      <div data-testid={`pro-feature-${featureName.toLowerCase().replace(/\s+/g, '-')}`}>
        Pro Feature: {featureName}
      </div>
    );
  },
}));

// Mock Lucide icons
jest.mock('lucide-react', () => ({
  Pencil: () => <div data-testid="pencil-icon" />,
  Eye: () => <div data-testid="eye-icon" />,
  Plus: () => <div data-testid="plus-icon" />,
  Trash2: () => <div data-testid="trash2-icon" />,
  Save: () => <div data-testid="save-icon" />,
  Download: () => <div data-testid="download-icon" />,
  Mic: () => <div data-testid="mic-icon" />,
}));

describe('MinutesDisplay', () => {
  const mockMinutes = {
    title: 'Team Standup',
    date: '2023-06-15',
    attendees: ['John Doe', 'Sarah Smith'],
    agenda: ['Project status update', 'Upcoming deadlines'],
    discussion: [
      {
        topic: 'Project Status',
        summary: 'John reported that the frontend implementation is 80% complete.'
      }
    ],
    actionItems: [
      { assignee: 'John', task: 'Complete frontend implementation by Friday' },
      { assignee: 'Sarah', task: 'Prepare marketing materials by Wednesday' },
    ],
    decisions: [
      {
        description: 'Prioritize remaining features for product launch',
        madeBy: 'Team consensus',
        date: '2023-06-15'
      }
    ],
    nextSteps: [
      {
        description: 'Review marketing materials',
        owner: 'Mike Johnson'
      }
    ]
  };

  const mockProps = {
    minutes: mockMinutes,
    isEditing: false,
    onEditToggle: jest.fn(),
    onUpdateMinutes: jest.fn(),
    isProUser: false,
    onUpgradeClick: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders minutes display with all sections when minutes are provided', () => {
    render(<MinutesDisplay {...mockProps} />);

    expect(screen.getByText('Team Standup')).toBeInTheDocument();
    expect(screen.getByText('Date: 2023-06-15')).toBeInTheDocument();
    
    // Check that all sections are rendered
    expect(screen.getByTestId('editable-section-attendees')).toBeInTheDocument();
    expect(screen.getByTestId('editable-section-agenda')).toBeInTheDocument();
    expect(screen.getByTestId('editable-section-discussion-points')).toBeInTheDocument();
    expect(screen.getByTestId('editable-section-action-items')).toBeInTheDocument();
    expect(screen.getByTestId('editable-section-decisions')).toBeInTheDocument();
    expect(screen.getByTestId('editable-section-next-steps')).toBeInTheDocument();
  });

  it('shows pro feature indicators when user is not pro', () => {
    render(<MinutesDisplay {...mockProps} />);

    expect(screen.getByTestId('pro-feature-save-minutes-to-your-account')).toBeInTheDocument();
    expect(screen.getByTestId('pro-feature-export-minutes-as-pdf-or-docx')).toBeInTheDocument();
    expect(screen.getByTestId('pro-feature-audio-transcription')).toBeInTheDocument();
  });

  it('hides pro feature indicators when user is pro', () => {
    const props = {
      ...mockProps,
      isProUser: true,
    };

    render(<MinutesDisplay {...props} />);

    expect(screen.queryByTestId('pro-feature-save-minutes-to-your-account')).not.toBeInTheDocument();
    expect(screen.queryByTestId('pro-feature-export-minutes-as-pdf-or-docx')).not.toBeInTheDocument();
    expect(screen.queryByTestId('pro-feature-audio-transcription')).not.toBeInTheDocument();
  });

  it('calls onEditToggle when edit/preview button is clicked', () => {
    render(<MinutesDisplay {...mockProps} />);

    const editButton = screen.getByText('Edit');
    fireEvent.click(editButton);

    expect(mockProps.onEditToggle).toHaveBeenCalled();
  });

  it('calls onUpgradeClick when save button is clicked by non-pro user', () => {
    render(<MinutesDisplay {...mockProps} />);

    const saveButton = screen.getByText('Save');
    fireEvent.click(saveButton);

    expect(mockProps.onUpgradeClick).toHaveBeenCalled();
  });

  it('calls onUpgradeClick when export PDF button is clicked by non-pro user', () => {
    render(<MinutesDisplay {...mockProps} />);

    const exportPdfButton = screen.getByText('Export PDF');
    fireEvent.click(exportPdfButton);

    expect(mockProps.onUpgradeClick).toHaveBeenCalled();
  });

  it('calls onUpgradeClick when export DOCX button is clicked by non-pro user', () => {
    render(<MinutesDisplay {...mockProps} />);

    const exportDocxButton = screen.getByText('Export DOCX');
    fireEvent.click(exportDocxButton);

    expect(mockProps.onUpgradeClick).toHaveBeenCalled();
  });

  it('calls onUpgradeClick when audio transcription button is clicked by non-pro user', () => {
    render(<MinutesDisplay {...mockProps} />);

    const transcriptionButton = screen.getByText('Transcribe Audio Recording');
    fireEvent.click(transcriptionButton);

    expect(mockProps.onUpgradeClick).toHaveBeenCalled();
  });

  it('shows a message when no minutes are provided', () => {
    const props = {
      ...mockProps,
      minutes: null,
    };

    render(<MinutesDisplay {...props} />);

    expect(screen.getByText('Minutes will appear here after generation')).toBeInTheDocument();
  });
});
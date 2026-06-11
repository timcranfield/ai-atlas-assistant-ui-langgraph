import fs from 'fs';
import path from 'path';

let cachedSkillsContent: string | null = null;

/**
 * Load all skill files from the skills directory and format them as a structured string.
 * Content is cached at module load time to avoid repeated file I/O.
 *
 * Returns a formatted string containing:
 * - Campaign Subject Writer skill and signals
 * - Campaign Body Writer skill and signals
 * - User Personas
 *
 * If any file cannot be read, logs a warning and returns an empty string rather than crashing.
 */
export function loadSkills(): string {
  // Return cached content if already loaded
  if (cachedSkillsContent !== null) {
    return cachedSkillsContent;
  }

  try {
    const skillsDir = path.join(process.cwd(), 'skills');

    // Helper function to safely read a file
    const safeReadFile = (filePath: string): string => {
      try {
        return fs.readFileSync(filePath, 'utf-8');
      } catch (error) {
        console.warn('Warning: Could not read skill file', filePath, error);
        return '';
      }
    };

    // Read all skill files
    const campaignSubjectWriterSkill = safeReadFile(
      path.join(skillsDir, 'campaign-subject-writer', 'SKILL.md')
    );
    const campaignSubjectWriterSignals = safeReadFile(
      path.join(skillsDir, 'campaign-subject-writer', 'signals.md')
    );
    const campaignBodyWriterSkill = safeReadFile(
      path.join(skillsDir, 'campaign-body-writer', 'SKILL.md')
    );
    const campaignBodyWriterSignals = safeReadFile(
      path.join(skillsDir, 'campaign-body-writer', 'signals.md')
    );
    const uxPersonas = safeReadFile(
      path.join(skillsDir, 'CM_UX_Personas.md')
    );

    // If no content was successfully read, return empty string
    if (
      !campaignSubjectWriterSkill &&
      !campaignBodyWriterSkill &&
      !uxPersonas
    ) {
      console.warn('Warning: No skill files were successfully loaded');
      cachedSkillsContent = '';
      return cachedSkillsContent;
    }

    // Format the skills content
    const formattedContent = [
      '---',
      '',
      '## Writer Skills',
      '',
      '### Campaign Subject Writer',
      '',
      campaignSubjectWriterSkill,
      '',
      '#### Supporting Evidence',
      '',
      campaignSubjectWriterSignals,
      '',
      '---',
      '',
      '### Email Body Writer',
      '',
      campaignBodyWriterSkill,
      '',
      '#### Supporting Evidence',
      '',
      campaignBodyWriterSignals,
      '',
      '---',
      '',
      '## User Personas',
      '',
      uxPersonas
    ]
      .filter(section => section !== '') // Remove completely empty sections
      .join('\n');

    cachedSkillsContent = formattedContent;
    return cachedSkillsContent;
  } catch (error) {
    console.warn('Error loading skills:', error);
    cachedSkillsContent = '';
    return cachedSkillsContent;
  }
}

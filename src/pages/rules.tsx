import { ChangeEvent, useEffect, useState } from 'react';
import {
  Card,
  Accordion,
  AccordionItem,
  Button,
  Chip,
  Link,
  Tooltip,
} from '@heroui/react';
import { useDebouncedValue } from '@hooks/use-debounced-value';
import { ExpandAllIcon, CollapseAllIcon } from '@components/icons';
import { title } from '@components/primitives';
import { MarkdownText } from '@components/common/markdown-text';
import { SearchInput } from '@components/common/search-input';
import { splitMarkdown, MarkdownSection } from '@utils/split-markdown';
import { parseFrontMatter } from '@utils/parse-front-matter';
import { FullScreenLoader } from '@components/common/fullscreen-loader';

const rulesDocuments = Object.entries(
  import.meta.glob<string>('../content/rules/en-*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
  })
)
  .flatMap(([path, content]) => {
    const match = path.match(/en-(\d{4})\.md$/);

    return match ? [{ year: match[1], content }] : [];
  })
  .sort((a, b) => b.year.localeCompare(a.year));

export const RulesPage = () => {
  const [sections, setSections] = useState<MarkdownSection[]>([]);
  const [meta, setMeta] = useState<Record<string, string>>();
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set(['1']));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState(
    rulesDocuments[0]?.year ?? ''
  );
  const selectedDocument = rulesDocuments.find(
    (document) => document.year === selectedYear
  );
  const debouncedQuery = useDebouncedValue(searchQuery, 20);

  useEffect(() => {
    if (!selectedDocument) return;

    const nextSections = splitMarkdown(selectedDocument.content, 2);
    const allKeys = new Set(nextSections.map((_, index) => String(index)));

    setMeta(parseFrontMatter(selectedDocument.content).meta);
    setSelectedKeys(allKeys);
    setSections(nextSections);
  }, [selectedDocument]);

  useEffect(() => {
    if (!debouncedQuery) {
      setSelectedKeys(new Set(sections.map((_, index) => String(index))));

      return;
    }

    const matchedKeys = new Set<string>();

    sections.forEach((section, index) => {
      if (section.content.toLowerCase().includes(debouncedQuery)) {
        matchedKeys.add(String(index));
      }
    });

    setSelectedKeys(matchedKeys);
  }, [debouncedQuery, sections]);

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value.toLowerCase());
  };

  const handleToggleAll = () => {
    if (sections.length === 0) return;

    const allKeys = new Set(sections.map((_, index) => String(index)));

    if (selectedKeys.size === sections.length) setSelectedKeys(new Set());
    else setSelectedKeys(allKeys);
  };

  const ToggleAllButton = () => {
    const allSelected = selectedKeys.size === sections.length;

    return (
      <Tooltip
        showArrow
        content={allSelected ? 'Collapse all' : 'Expand all'}
        delay={200}
      >
        <Button
          isIconOnly
          className="w-fit text-md"
          variant="flat"
          onPress={handleToggleAll}
        >
          {allSelected ? <CollapseAllIcon /> : <ExpandAllIcon />}
        </Button>
      </Tooltip>
    );
  };

  return sections.length === 0 ? (
    <FullScreenLoader />
  ) : (
    <section className="flex flex-col items-left justify-center gap-4 sm:py-8 w-full">
      <div className="inline-block w-full text-left justify-center">
        <h1 className={title()}>Rules</h1>

        <div className="flex flex-col gap-1 justify-between sm:items-center w-full sm:gap-3 mt-3 sm:flex-row">
          <div className="flex items-center gap-2">
            <label className="flex w-fit items-center gap-2 text-sm">
              <span>Selected version:</span>
              <select
                className="rounded-medium border border-default-200 bg-content1 px-3 py-2"
                value={selectedYear}
                onChange={(event) => setSelectedYear(event.target.value)}
              >
                {rulesDocuments.map((document) => (
                  <option key={document.year} value={document.year}>
                    {document.year}
                  </option>
                ))}
              </select>
            </label>
            {selectedYear !== rulesDocuments[0]?.year && (
              <Chip color="warning" size="sm" variant="flat">
                Outdated rules
              </Chip>
            )}
          </div>

          {meta?.last_update && (
            <p className="text-sm text-default-500">
              Last updated:{' '}
              {new Date(meta.last_update).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          )}
        </div>

        <Card className="p-3 mt-2 w-full flex flex-col gap-3 items-center">
          <div className="flex justify-between w-full gap-3">
            <SearchInput onChange={handleSearch} />
            <ToggleAllButton />
          </div>
          <Accordion
            selectedKeys={selectedKeys}
            selectionMode="multiple"
            variant="shadow"
            onSelectionChange={(keys) => {
              if (keys === 'all') return;
              setSelectedKeys(new Set([...keys].map(String)));
            }}
          >
            {sections.map((section, index) => (
              <AccordionItem key={index} title={section.title}>
                <MarkdownText
                  content={section.content}
                  searchQuery={debouncedQuery}
                />
              </AccordionItem>
            ))}
          </Accordion>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              isExternal
              showAnchorIcon
              className="w-fit text-default-600 text-xs"
              href={`https://github.com/shdewz/3wc-web/blob/master/src/content/rules/en-${selectedYear}.md`}
              size="sm"
            >
              View source
            </Link>
            <Link
              isExternal
              showAnchorIcon
              className="w-fit text-default-600 text-xs"
              href={`https://github.com/shdewz/3wc-web/commits/master/src/content/rules/en-${selectedYear}.md`}
              size="sm"
            >
              View change history
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
};

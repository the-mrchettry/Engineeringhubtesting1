

'use client';

import React from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Trash2, PlusCircle, Save } from 'lucide-react';
import type { Quiz, MCQ } from '@/lib/types';
import { courses } from '@/lib/data';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const questionSchema = z.object({
  question: z.string().min(1, 'Question cannot be empty.'),
  options: z.array(z.string().min(1, 'Option cannot be empty.')).length(4, 'There must be 4 options.'),
  correctAnswer: z.string().min(1, 'A correct answer must be selected.'),
  id: z.string().optional(), // Keep ID for existing questions
});

export const quizFormSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  description: z.string().min(1, 'Description is required.'),
  discipline: z.string().min(1, 'Course is required.'),
  questions: z.array(questionSchema).min(1, 'At least one question is required.'),
  displayStatus: z.enum(['published', 'coming-soon', 'not-available', 'not-showing']).default('published'),
  quizType: z.enum(['main', 'simple']).default('main'),
});

export type QuizFormData = z.infer<typeof quizFormSchema>;

interface QuizFormProps {
  quiz?: Quiz;
  onSave: (data: QuizFormData) => void;
  isSaving?: boolean;
}

const defaultQuestion: Omit<MCQ, 'id'> = {
  question: '',
  options: ['', '', '', ''],
  correctAnswer: '',
};

// Memoize the calculation of unique disciplines to prevent re-computation on every render.
const uniqueDisciplines = [...new Set(courses.map(c => c.name.replace(' Engineering', '')))].filter(c => c !== 'All');

export function QuizForm({ quiz, onSave, isSaving }: QuizFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<QuizFormData>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: quiz
      ? {
          ...quiz,
          questions: quiz.questions,
          quizType: quiz.quizType || 'main', // Default to main if not set
        }
      : {
          title: '',
          description: '',
          discipline: '',
          questions: [defaultQuestion],
          displayStatus: 'published',
          quizType: 'main',
        },
  });
  
  const [activeAccordionItem, setActiveAccordionItem] = React.useState('item-0');


  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questions',
  });
  
  const handleAddQuestion = () => {
    append(defaultQuestion);
    // Set the new last item as the active one
    setActiveAccordionItem(`item-${fields.length}`);
  };

  const onSubmit = (data: QuizFormData) => {
    onSave(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Quiz Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Quiz Title</Label>
            <Input id="title" {...register('title')} />
            {errors.title && <p className="text-destructive text-sm mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register('description')} />
            {errors.description && <p className="text-destructive text-sm mt-1">{errors.description.message}</p>}
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
                <Label>Course</Label>
                <Controller
                name="discipline"
                control={control}
                render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                    <SelectContent>
                        {uniqueDisciplines.map(disc => (
                        <SelectItem key={disc} value={disc}>
                            {disc}
                        </SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                )}
                />
                {errors.discipline && <p className="text-destructive text-sm mt-1">{errors.discipline.message}</p>}
            </div>
             <div>
                <Label>Display Status</Label>
                <Controller
                name="displayStatus"
                control={control}
                render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select display status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="coming-soon">Coming Soon</SelectItem>
                        <SelectItem value="not-available">Not Available</SelectItem>
                        <SelectItem value="not-showing">Not Showing</SelectItem>
                    </SelectContent>
                    </Select>
                )}
                />
                {errors.displayStatus && <p className="text-destructive text-sm mt-1">{errors.displayStatus.message}</p>}
            </div>
             <div>
                <Label>Quiz Type</Label>
                 <Controller
                    name="quizType"
                    control={control}
                    render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select quiz type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="main">Main (updates leaderboard)</SelectItem>
                            <SelectItem value="simple">Simple (practice only)</SelectItem>
                        </SelectContent>
                        </Select>
                    )}
                    />
                {errors.quizType && <p className="text-destructive text-sm mt-1">{errors.quizType.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
        </CardHeader>
        <CardContent>
             <Accordion 
                type="single" 
                collapsible 
                className="space-y-4"
                value={activeAccordionItem}
                onValueChange={setActiveAccordionItem}
            >
                {fields.map((field, index) => {
                    const questionOptions = watch(`questions.${index}.options`);
                    return (
                    <AccordionItem key={field.id} value={`item-${index}`} className="border rounded-md relative">
                        <AccordionTrigger className="p-4 hover:no-underline w-full">
                           <div className="flex justify-between items-center w-full pr-4">
                                <Label className="text-lg font-semibold cursor-pointer">Question {index + 1}</Label>
                                {fields.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive h-8 w-8 hover:bg-destructive/10"
                                    onClick={(e) => {
                                        e.stopPropagation(); // prevent accordion from toggling
                                        remove(index);
                                    }}
                                >
                                    <Trash2 className="h-4 w-4" />
                                    <span className='sr-only'>Remove Question</span>
                                </Button>
                                )}
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-4 pt-0">
                             <div className="space-y-4">
                                <div>
                                <Label htmlFor={`questions.${index}.question`}>Question Text</Label>
                                <Textarea id={`questions.${index}.question`} {...register(`questions.${index}.question`)} />
                                {errors.questions?.[index]?.question && <p className="text-destructive text-sm mt-1">{errors.questions?.[index]?.question?.message}</p>}
                                </div>
                                
                                <div>
                                    <Label>Options</Label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {Array.from({ length: 4 }).map((_, optionIndex) => (
                                        <div key={optionIndex}>
                                            <Label htmlFor={`questions.${index}.options.${optionIndex}`} className="sr-only">Option {optionIndex + 1}</Label>
                                            <Input
                                            id={`questions.${index}.options.${optionIndex}`}
                                            {...register(`questions.${index}.options.${optionIndex}`)}
                                            placeholder={`Option ${optionIndex + 1}`}
                                            />
                                            {errors.questions?.[index]?.options?.[optionIndex] && <p className="text-destructive text-sm mt-1">{errors.questions?.[index]?.options?.[optionIndex]?.message}</p>}
                                        </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <Label>Correct Answer</Label>
                                    <Controller
                                        name={`questions.${index}.correctAnswer`}
                                        control={control}
                                        render={({ field: controllerField }) => (
                                        <RadioGroup
                                            onValueChange={controllerField.onChange}
                                            value={controllerField.value}
                                            className="space-y-2"
                                        >
                                            {questionOptions?.map((option, optionIndex) => (
                                            <div key={optionIndex} className="flex items-center space-x-2 p-2 border rounded-md has-[:checked]:bg-green-100 dark:has-[:checked]:bg-green-900/50">
                                                <RadioGroupItem value={option} id={`q${index}-o${optionIndex}`} disabled={!option}/>
                                                <Label htmlFor={`q${index}-o${optionIndex}`} className="flex-1 font-normal cursor-pointer">
                                                    {option || <span className="text-muted-foreground italic">Enter option text...</span>}
                                                </Label>
                                            </div>
                                            ))}
                                        </RadioGroup>
                                        )}
                                    />
                                    {errors.questions?.[index]?.correctAnswer && <p className="text-destructive text-sm mt-1">{errors.questions?.[index]?.correctAnswer?.message}</p>}
                                </div>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    )
                })}
            </Accordion>

            <Button type="button" variant="outline" onClick={handleAddQuestion} className="mt-6">
                <PlusCircle className="mr-2" /> Add Question
            </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={isSaving}>
          <Save className="mr-2" /> {isSaving ? 'Saving...' : 'Save Quiz'}
        </Button>
      </div>
    </form>
  );
}
